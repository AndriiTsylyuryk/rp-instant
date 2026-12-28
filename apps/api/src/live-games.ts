import type { Server, Socket } from "socket.io";
import { ANSWER_GRACE_MS, scoreAnswer, type LeaderboardRow } from "@rp/shared";
import { invalidateGame } from "./game-cache.js";
import { trackGame } from "./game-registry.js";
import { logger } from "./logger.js";
import { saveGameStatsWithRetry } from "./repo/analytics.js";
import { saveAnswers, sumPointsByParticipant, type AnswerInput } from "./repo/answers.js";
import { updateFanStatsForGame } from "./repo/fan-stats.js";
import {
  getGameById,
  listRunningGameIds,
  saveFinalTop,
  setGameStatus,
  type Game,
} from "./repo/games.js";
import { listPlayers, saveScores } from "./repo/participants.js";
import {
  getQuestionsForGame,
  isCorrectOption,
  toPublicQuestion,
  type Question,
} from "./repo/questions.js";
import { computeState } from "./state.js";

const TOP_N = 10;
const SCREEN_TOP_N = 5;
/** setTimeout overflows past ~24.8 days: a start further away is looked at again every hour. */
const MAX_TIMER_MS = 60 * 60_000;
/** In the lobby the player count goes out at most this often, not on every join. */
const PLAYERS_EVERY_MS = 2000;

/** A player's own result of the last round it answered, shown in that round's pause. */
export type RoundResult = {
  index: number;
  option: number;
  isCorrect: boolean;
  points: number;
};

export type AnswerError = "closed" | "wrong_question" | "bad_option" | "already_answered";

type Player = {
  nickname: string;
  score: number;
  hidden: boolean;
  rank: number;
  last: RoundResult | null;
};

/**
 * One game the API runs: the clock moves it from phase to phase (timers on its schedule) and
 * every change is pushed to its rooms. Scores live here for the whole game; a round's answers
 * live here until the round closes, then they are scored, saved in batches and dropped.
 *
 * Rooms of a game: `game:<id>` everyone, `players:<id>` the players, `screen:<id>` the big
 * screen. A player's own score and place go straight to its sockets, never to a room.
 */
export type LiveGame = {
  game: Game;
  questions: Question[];
  /** By participant id; the big screen is not a player. */
  players: Map<string, Player>;
  /** The open round's answers by participant id: the option and when it arrived. */
  answers: Map<string, { option: number; at: number }>;
  /** The question whose answers are taken now. */
  openIndex: number | null;
  reveal: { index: number; correctOption: number | null; counts: number[] } | null;
  top: LeaderboardRow[];
  timer?: NodeJS.Timeout;
  playersTimer?: NodeJS.Timeout;
  /** The answer writes of closed rounds, in order: the end waits for them. */
  saving: Promise<void>;
  ending: Promise<void> | null;
};

// shortcut: state lives in this one process, so run exactly one API instance (DEPLOY.md).
const games = new Map<string, LiveGame>();
const loading = new Map<string, Promise<LiveGame | null>>();
let io: Server | null = null;

/** The Socket.IO server the games push to (sockets.ts). */
export function setLiveIo(server: Server | null): void {
  io = server;
}

const gameRoom = (gameId: string) => `game:${gameId}`;
const playersRoom = (gameId: string) => `players:${gameId}`;
const screenRoom = (gameId: string) => `screen:${gameId}`;

/** The running game, loaded from the database on first use (null: no such game, or a draft). */
export function getLiveGame(gameId: string): Promise<LiveGame | null> {
  const hit = games.get(gameId);
  if (hit) return Promise.resolve(hit);

  let running = loading.get(gameId);
  if (!running) {
    running = load(gameId).finally(() => loading.delete(gameId));
    loading.set(gameId, running);
  }
  return running;
}

async function load(gameId: string): Promise<LiveGame | null> {
  const game = await getGameById(gameId);
  if (!game || game.status === "draft") return null;

  // After a restart the scores come back from the saved answers; the open round's are lost.
  const [questions, rows, points] = await Promise.all([
    getQuestionsForGame(gameId),
    listPlayers(gameId),
    sumPointsByParticipant(gameId),
  ]);

  const live: LiveGame = {
    game,
    questions,
    players: new Map(),
    answers: new Map(),
    openIndex: null,
    reveal: null,
    top: [],
    saving: Promise.resolve(),
    ending: null,
  };
  for (const row of rows) {
    live.players.set(row.id, {
      nickname: row.nickname,
      score: points.get(row.id) ?? 0,
      hidden: row.hidden,
      rank: 0,
      last: null,
    });
  }
  rank(live);

  games.set(gameId, live);
  tick(live);
  return live;
}

/** Loads every published game that is not over, so its clock runs with nobody watching. */
export async function loadRunningGames(): Promise<void> {
  for (const gameId of await listRunningGameIds()) {
    await getLiveGame(gameId).catch((err) =>
      logger.error({ err, gameId }, "loading a running game failed"),
    );
  }
}

/** Re-reads a game the manager changed (start, details, questions) and tells its sockets. */
export async function refreshLiveGame(gameId: string): Promise<void> {
  const live = games.get(gameId);
  if (!live) {
    await getLiveGame(gameId);
    return;
  }
  if (live.ending) return;

  const [game, questions] = await Promise.all([
    getGameById(gameId),
    getQuestionsForGame(gameId),
  ]);
  if (!game || game.status === "draft") {
    dropLiveGame(gameId);
    return;
  }
  live.game = game;
  live.questions = questions;
  tick(live);
}

/** The manager ends the game now; the open round is scored with the answers it has. */
export async function endLiveGame(gameId: string): Promise<void> {
  const live = await getLiveGame(gameId);
  if (live) await end(live);
}

/** Forgets a game and closes its sockets: its results window is over, or it was deleted. */
export function dropLiveGame(gameId: string): void {
  const live = games.get(gameId);
  if (!live) return;

  games.delete(gameId);
  clearTimeout(live.timer);
  clearTimeout(live.playersTimer);
  // The clients ask once more (useGameSocket) and learn that the game is gone or its window over.
  io?.in(gameRoom(gameId)).disconnectSockets(true);
}

/** A player who just joined: counted at once, before it opens its socket. */
export async function addLivePlayer(
  gameId: string,
  participant: { id: string; nickname: string },
): Promise<void> {
  const live = await getLiveGame(gameId);
  if (live) playerOf(live, participant);
}

/** A player's socket joins the game's rooms and gets the state at once (also after a reconnect). */
export function attachPlayer(
  live: LiveGame,
  participant: { id: string; nickname: string },
  socket: Socket,
): void {
  const player = playerOf(live, participant);
  const gameId = live.game.id;
  socket.data.participantId = participant.id;
  void socket.join([gameRoom(gameId), playersRoom(gameId)]);

  // Its own part first, as in broadcast: a pause then shows the player's answer from the start.
  socket.emit("me", meOf(participant.id, player));
  socket.emit("state", stateOf(live, Date.now()));
}

/** The big screen is not a player: it is in no table and gets the screen's own state. */
export function attachScreen(live: LiveGame, socket: Socket): void {
  const gameId = live.game.id;
  void socket.join([gameRoom(gameId), screenRoom(gameId)]);

  socket.emit("state", screenStateOf(live, stateOf(live, Date.now())));
}

/** Takes a player's answer to the open question; it is scored when the round closes. */
export function answer(
  live: LiveGame,
  participantId: string,
  index: number,
  option: number,
  at: number,
): AnswerError | null {
  if (live.openIndex === null) return "closed";
  if (index !== live.openIndex) return "wrong_question";

  const question = live.questions[index];
  if (!question || option < 0 || option >= question.options.length) return "bad_option";
  if (live.answers.has(participantId)) return "already_answered";

  live.answers.set(participantId, { option, at });
  return null;
}

/** Moves the game to the phase of the clock, pushes it, and sets the timer for the next change. */
function tick(live: LiveGame): void {
  clearTimeout(live.timer);
  if (live.ending) return;
  trackGame(live.game);

  const now = Date.now();
  const { phase, nextBoundaryAt } = computeState(live.game, now);

  // A round closes ANSWER_GRACE_MS after its question, for the answers still on their way.
  const closed = live.openIndex !== null && now >= closeAt(live, live.openIndex);
  if (closed) closeRound(live);

  if (typeof phase !== "string" && phase.type === "final") {
    void end(live).catch((err) =>
      logger.error({ err, gameId: live.game.id }, "ending the game failed"),
    );
    return;
  }
  if (typeof phase !== "string" && phase.type === "question" && live.openIndex !== phase.index) {
    openRound(live, phase.index);
  }

  broadcast(live, closed);

  // While a round is open the next change is its close: the pause goes out with the answer.
  const next = live.openIndex !== null ? closeAt(live, live.openIndex) : nextBoundaryAt;
  if (next !== null) {
    live.timer = setTimeout(
      () => tick(live),
      Math.min(Math.max(0, next - now) + 1, MAX_TIMER_MS),
    );
  }
}

function closeAt(live: LiveGame, index: number): number {
  const item = live.game.schedule!.questions[index];
  return live.game.startsAt! + item.closesAt + ANSWER_GRACE_MS;
}

function openRound(live: LiveGame, index: number): void {
  live.openIndex = index;
  live.answers = new Map();

  if (live.game.status === "lobby") {
    live.game = { ...live.game, status: "live" };
    const { game } = live;
    void setGameStatus(game.id, "live")
      .then(() => invalidateGame(game))
      .catch((err) => logger.error({ err, gameId: game.id }, "setting the game live failed"));
  }
}

/** Scores the open round into the players, saves its answers in the background and drops them. */
function closeRound(live: LiveGame): void {
  const index = live.openIndex!;
  const answers = live.answers;
  live.openIndex = null;
  live.answers = new Map();

  const { game } = live;
  const question = live.questions[index];
  const item = game.schedule?.questions[index];
  if (!question || !item || game.startsAt === null) return;

  const opensAt = game.startsAt + item.opensAt;
  const counts = question.options.map(() => 0);
  const rows: AnswerInput[] = [];

  for (const [participantId, { option, at }] of answers) {
    const player = live.players.get(participantId);
    if (!player) continue;

    const elapsedMs = Math.max(0, at - opensAt);
    const isCorrect = isCorrectOption(question, option);
    const points = scoreAnswer(question, isCorrect, elapsedMs, item.closesAt - item.opensAt);

    counts[option] += 1;
    player.score += points;
    player.last = { index, option, isCorrect, points };
    rows.push({
      gameId: game.id,
      participantId,
      questionId: question.id,
      option,
      answeredAt: at,
      elapsedMs,
      isCorrect,
      points,
    });
  }

  live.reveal = { index, correctOption: question.correctOption, counts };
  rank(live);
  live.saving = live.saving.then(() =>
    saveAnswers(rows).catch((err) =>
      logger.error({ err, gameId: game.id, index }, "saving a round's answers failed"),
    ),
  );
}

/** Ends the game in memory at once (the sockets see it now) and saves the result. */
function end(live: LiveGame): Promise<void> {
  if (!live.ending) {
    clearTimeout(live.timer);
    if (live.openIndex !== null) closeRound(live);
    live.game = { ...live.game, status: "ended", endedAt: Date.now() };
    trackGame(live.game);
    broadcast(live, true);
    // A failed save may be tried again: by the manager's "end", or by a restart.
    live.ending = saveEnd(live).catch((err) => {
      live.ending = null;
      throw err;
    });
  }
  return live.ending;
}

async function saveEnd(live: LiveGame): Promise<void> {
  const { game } = live;
  await live.saving;
  await saveScores(
    [...live.players].flatMap(([id, player]) =>
      player.score > 0 ? [{ id, score: player.score }] : [],
    ),
  );
  await saveFinalTop(game.id, live.top);
  invalidateGame(game);

  void updateFanStatsForGame(game.id, game.clubId).catch((err) =>
    logger.error({ err, gameId: game.id }, "fan stats update failed"),
  );
  void saveGameStatsWithRetry(game.id, game.clubId).catch((err) =>
    logger.error({ err, gameId: game.id }, "game stats save failed"),
  );
}

/** Ranks by score, a tie sharing the place; the table's ties keep the join order. */
function rank(live: LiveGame): void {
  const board = [...live.players.values()]
    .filter((player) => !player.hidden)
    .sort((a, b) => b.score - a.score);

  board.forEach((player, i) => {
    player.rank = i > 0 && board[i - 1].score === player.score ? board[i - 1].rank : i + 1;
  });
  live.top = board
    .slice(0, TOP_N)
    .map((player, i) => ({ rank: i + 1, nickname: player.nickname, score: player.score }));
}

function playerOf(live: LiveGame, participant: { id: string; nickname: string }): Player {
  let player = live.players.get(participant.id);
  if (!player) {
    let ahead = 0;
    for (const other of live.players.values()) if (!other.hidden && other.score > 0) ahead += 1;

    player = {
      nickname: participant.nickname,
      score: 0,
      hidden: false,
      rank: ahead + 1,
      last: null,
    };
    live.players.set(participant.id, player);
    announcePlayers(live);
  }
  return player;
}

function countPlayers(live: LiveGame): number {
  let count = 0;
  for (const player of live.players.values()) if (!player.hidden) count += 1;
  return count;
}

function announcePlayers(live: LiveGame): void {
  live.playersTimer ??= setTimeout(() => {
    live.playersTimer = undefined;
    io?.to(gameRoom(live.game.id)).emit("players", countPlayers(live));
  }, PLAYERS_EVERY_MS);
}

/** What every player gets; the big screen gets more (screenStateOf). */
function stateOf(live: LiveGame, now: number) {
  const { game } = live;
  const { phase, nextBoundaryAt } = computeState(game, now);
  const index =
    typeof phase !== "string" && (phase.type === "question" || phase.type === "pause")
      ? phase.index
      : null;
  const question = index === null ? undefined : live.questions[index];

  return {
    serverNow: now,
    phase,
    nextBoundaryAt,
    players: countPlayers(live),
    question: question ? toPublicQuestion(question) : null,
    reveal:
      typeof phase !== "string" && phase.type === "pause" && live.reveal?.index === index
        ? live.reveal
        : null,
    top: live.top,
    game: {
      id: game.id,
      // The phones show a club's own extras by it (the Sisering card of Bigbank Kalev).
      clubId: game.clubId,
      title: game.title,
      locale: game.locale,
      startsAt: game.startsAt,
      joiningLocked: game.joiningLocked,
      schedule: game.schedule,
    },
  };
}

function screenStateOf(live: LiveGame, base: ReturnType<typeof stateOf>) {
  const { game } = live;
  return {
    ...base,
    top: live.top.slice(0, SCREEN_TOP_N),
    joinCode: game.code,
    homeTeam: game.homeTeam,
    opponent: game.opponent,
    stadium: game.stadium,
    // An early end from the admin starts the winner then, not at the end of the schedule.
    endedAt: game.endedAt,
    questionCount: game.schedule?.questionCount ?? 0,
  };
}

function meOf(id: string, player: Player) {
  return {
    me: { id, nickname: player.nickname, score: player.score, rank: player.rank },
    last: player.last,
  };
}

/**
 * Pushes the state to the game's rooms (Socket.IO encodes each emit once for the whole room).
 * `withMe`: each player's own score and place first, straight to its sockets, so the pause it
 * opens already shows the player's result.
 */
function broadcast(live: LiveGame, withMe: boolean): void {
  if (!io) return;
  const gameId = live.game.id;

  if (withMe) {
    const namespace = io.of("/");
    for (const socketId of namespace.adapter.rooms.get(playersRoom(gameId)) ?? []) {
      const socket = namespace.sockets.get(socketId);
      const id: unknown = socket?.data.participantId;
      const player = typeof id === "string" ? live.players.get(id) : undefined;
      if (socket && player) socket.emit("me", meOf(id as string, player));
    }
  }

  const base = stateOf(live, Date.now());
  io.to(playersRoom(gameId)).emit("state", base);
  io.to(screenRoom(gameId)).emit("state", screenStateOf(live, base));
}
