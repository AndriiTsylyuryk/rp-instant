import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import { io as connect, type Socket } from "socket.io-client";
import type { Schedule } from "@rp/shared";
import type { Game } from "../src/repo/games.js";

const mocks = vi.hoisted(() => ({
  getGameById: vi.fn(),
  listRunningGameIds: vi.fn(),
  saveFinalTop: vi.fn(),
  setGameStatus: vi.fn(),
  getQuestionsForGame: vi.fn(),
  listPlayers: vi.fn(),
  saveScores: vi.fn(),
  saveAnswers: vi.fn(),
  sumPointsByParticipant: vi.fn(),
  getSession: vi.fn(),
  invalidateSession: vi.fn(),
  getCachedGameByScreenToken: vi.fn(),
  invalidateGame: vi.fn(),
}));

vi.mock("../src/repo/pb.js", () => ({ pb: {}, withPb: () => Promise.resolve() }));
vi.mock("../src/repo/games.js", () => ({
  getGameById: mocks.getGameById,
  listRunningGameIds: mocks.listRunningGameIds,
  saveFinalTop: mocks.saveFinalTop,
  setGameStatus: mocks.setGameStatus,
}));
vi.mock("../src/repo/questions.js", async (importActual) => ({
  ...(await importActual<typeof import("../src/repo/questions.js")>()),
  getQuestionsForGame: mocks.getQuestionsForGame,
}));
vi.mock("../src/repo/participants.js", () => ({
  listPlayers: mocks.listPlayers,
  saveScores: mocks.saveScores,
}));
vi.mock("../src/repo/answers.js", () => ({
  saveAnswers: mocks.saveAnswers,
  sumPointsByParticipant: mocks.sumPointsByParticipant,
}));
vi.mock("../src/repo/fan-stats.js", () => ({
  updateFanStatsForGame: () => Promise.resolve(),
}));
vi.mock("../src/repo/analytics.js", () => ({
  saveGameStatsWithRetry: () => Promise.resolve(),
}));
vi.mock("../src/session-cache.js", () => ({
  getSession: mocks.getSession,
  invalidateSession: mocks.invalidateSession,
}));
vi.mock("../src/game-cache.js", () => ({
  getCachedGameByScreenToken: mocks.getCachedGameByScreenToken,
  invalidateGame: mocks.invalidateGame,
}));

import { dropLiveGame, endLiveGame, refreshLiveGame } from "../src/live-games.js";
import { attachSockets, SOCKET_PATH } from "../src/sockets.js";

const GAME_ID = "game_1";
const SCREEN = "S".repeat(24);
const ORIGIN = "http://localhost:5173";

// Two short questions, so a whole game runs in under two seconds.
const schedule: Schedule = {
  version: 1,
  questionCount: 2,
  questions: [
    { index: 0, kind: "quiz", opensAt: 0, closesAt: 400, pauseEndsAt: 700 },
    { index: 1, kind: "quiz", opensAt: 700, closesAt: 1100, pauseEndsAt: 1400 },
  ],
  endsAt: 1400,
};

const questions = [
  { id: "q0", index: 0, kind: "quiz", text: "Who?", options: ["A", "B"], correctOption: 1, doublePoints: false },
  { id: "q1", index: 1, kind: "quiz", text: "Where?", options: ["A", "B"], correctOption: 0, doublePoints: false },
];

const sessions: Record<string, { id: string; nickname: string }> = {
  token_1: { id: "p1", nickname: "neo" },
  token_2: { id: "p2", nickname: "trinity" },
};

function makeGame(overrides: Partial<Game> = {}): Game {
  return {
    id: GAME_ID,
    clubId: "club_1",
    title: "Derby",
    homeTeam: "Home",
    opponent: "Away",
    stadium: "Arena",
    code: "123456",
    status: "lobby",
    locale: "en",
    startsAt: Date.now() + 300,
    endedAt: null,
    schedule,
    joiningLocked: false,
    ...overrides,
  };
}

let app: FastifyInstance;
let url = "";
const sockets: Socket[] = [];

function open(
  options: { cookie?: string; screen?: string; origin?: string | null; polling?: boolean } = {},
): Socket {
  const socket = connect(url, {
    path: SOCKET_PATH,
    transports: options.polling ? ["polling"] : ["websocket"],
    autoConnect: false,
    reconnection: false,
    forceNew: true,
    auth: options.screen ? { screen: options.screen } : {},
    extraHeaders: {
      ...(options.origin === null ? {} : { origin: options.origin ?? ORIGIN }),
      ...(options.cookie ? { cookie: options.cookie } : {}),
    },
  });
  sockets.push(socket);
  return socket;
}

/** The next `event` whose payload matches; register before it can arrive. */
function next<T>(
  socket: Socket,
  event: string,
  match: (data: T) => boolean = () => true,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no matching ${event}`)), 4000);
    const on = (data: T) => {
      if (!match(data)) return;
      clearTimeout(timer);
      socket.off(event, on);
      resolve(data);
    };
    socket.on(event, on);
  });
}

type State = {
  phase: string | { type: string; index?: number };
  nextBoundaryAt: number | null;
  players: number;
  question: { index: number; text: string } | null;
  reveal: { index: number; correctOption: number; counts: number[] } | null;
  top: Array<{ rank: number; nickname: string; score: number }>;
  joinCode?: string;
  endedAt?: number | null;
};
type Me = { me: { id: string; score: number; rank: number }; last: { index: number; isCorrect: boolean; points: number } | null };

const phaseIs = (type: string, index?: number) => (state: State) =>
  typeof state.phase === "string"
    ? state.phase === type
    : state.phase.type === type && (index === undefined || state.phase.index === index);

beforeEach(async () => {
  vi.resetAllMocks();
  mocks.getGameById.mockImplementation(() => Promise.resolve(makeGame()));
  mocks.getQuestionsForGame.mockResolvedValue(questions);
  mocks.listPlayers.mockResolvedValue([]);
  mocks.sumPointsByParticipant.mockResolvedValue(new Map());
  mocks.saveAnswers.mockResolvedValue(undefined);
  mocks.saveScores.mockResolvedValue(undefined);
  mocks.saveFinalTop.mockResolvedValue(undefined);
  mocks.setGameStatus.mockResolvedValue(undefined);
  mocks.getSession.mockImplementation((token: string) =>
    Promise.resolve(sessions[token] ? { ...sessions[token], gameId: GAME_ID, fanId: null } : null),
  );
  mocks.getCachedGameByScreenToken.mockImplementation((token: string) =>
    Promise.resolve(token === SCREEN ? makeGame() : null),
  );

  app = Fastify();
  await app.register(cookie);
  attachSockets(app);
  await app.listen({ port: 0, host: "127.0.0.1" });
  const address = app.server.address();
  url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}`;
});

afterEach(async () => {
  for (const socket of sockets.splice(0)) socket.disconnect();
  dropLiveGame(GAME_ID);
  await app.close();
});

describe("a game over sockets", () => {
  it("runs on its clock: questions, answers, the pause with points, the end saved in batches", async () => {
    const neo = open({ cookie: "rp_play=token_1" });
    const trinity = open({ cookie: "rp_play=token_2" });
    const screen = open({ screen: SCREEN });

    const lobby = next<State>(neo, "state");
    const neoMe = next<Me>(neo, "me");
    const screenLobby = next<State>(screen, "state");
    const question0 = next<State>(neo, "state", phaseIs("question", 0));
    const trinityQuestion0 = next<State>(trinity, "state", phaseIs("question", 0));
    neo.connect();
    trinity.connect();
    screen.connect();

    expect((await lobby).phase).toEqual({ type: "lobby" });
    expect((await neoMe).me).toMatchObject({ id: "p1", score: 0 });
    // The screen is not a player and gets the screen's own state.
    expect(await screenLobby).toMatchObject({ joinCode: "123456", players: 2 });

    expect((await question0).question).toMatchObject({ index: 0, text: "Who?" });
    await trinityQuestion0;

    const pause0 = next<State>(neo, "state", phaseIs("pause", 0));
    const neoResult = next<Me>(neo, "me", (m) => m.last?.index === 0);
    const screenReveal = next<State>(screen, "state", phaseIs("pause", 0));

    expect(await neo.emitWithAck("answer", { index: 0, option: 1 })).toEqual({ ok: true });
    expect(await neo.emitWithAck("answer", { index: 0, option: 0 })).toEqual({ error: "already_answered" });
    expect(await neo.emitWithAck("answer", { index: 1, option: 0 })).toEqual({ error: "wrong_question" });
    expect(await neo.emitWithAck("answer", { index: 0, option: 7 })).toEqual({ error: "bad_option" });
    expect(await trinity.emitWithAck("answer", { index: 0, option: 0 })).toEqual({ ok: true });

    // The pause carries the right answer and the counts; each player gets its own result.
    const reveal = await pause0;
    expect(reveal.reveal).toEqual({ index: 0, correctOption: 1, counts: [1, 1] });
    const result = await neoResult;
    expect(result.last).toMatchObject({ index: 0, isCorrect: true });
    expect(result.last!.points).toBeGreaterThan(500);
    expect(result.me).toMatchObject({ score: result.last!.points, rank: 1 });
    expect(reveal.top.map((row) => row.nickname)).toEqual(["neo", "trinity"]);
    expect((await screenReveal).top).toHaveLength(2);

    // Late for question 1: nobody answers it, and the game ends on its own.
    const ended = next<State>(neo, "state", phaseIs("ended"));
    const screenEnded = next<State>(screen, "state", phaseIs("ended"));
    expect((await ended).top[0]).toMatchObject({ nickname: "neo", rank: 1 });
    expect((await screenEnded).endedAt).toEqual(expect.any(Number));

    await vi.waitFor(() => expect(mocks.saveFinalTop).toHaveBeenCalled());
    // One batch call per round, in order, then the scores and the table.
    expect(mocks.saveAnswers.mock.calls[0][0]).toEqual([
      expect.objectContaining({ participantId: "p1", questionId: "q0", option: 1, isCorrect: true }),
      expect.objectContaining({ participantId: "p2", questionId: "q0", option: 0, isCorrect: false, points: 0 }),
    ]);
    expect(mocks.saveAnswers.mock.calls[1][0]).toEqual([]);
    expect(mocks.saveScores).toHaveBeenCalledWith([{ id: "p1", score: result.me.score }]);
    expect(mocks.saveFinalTop).toHaveBeenCalledWith(GAME_ID, reveal.top);
    expect(mocks.setGameStatus).toHaveBeenCalledWith(GAME_ID, "live");
  });

  it("runs a promo before the quiz: its sponsor goes out, its answers score nobody", async () => {
    const sponsor = { name: "Acme", logoUrl: "/api/files/quiz_questions/p0/logo.png" };
    const promoFirst: Schedule = {
      version: 1,
      questionCount: 1,
      questions: [
        { index: 0, kind: "promo", opensAt: 0, closesAt: 400, pauseEndsAt: 700 },
        { index: 1, kind: "quiz", opensAt: 700, closesAt: 1100, pauseEndsAt: 1400 },
      ],
      endsAt: 1400,
    };
    mocks.getGameById.mockImplementation(() => Promise.resolve(makeGame({ schedule: promoFirst })));
    mocks.getQuestionsForGame.mockResolvedValue([
      { id: "p0", index: 0, kind: "promo", text: "Car?", options: ["A", "B"], correctOption: null, doublePoints: false, sponsor },
      { ...questions[1], index: 1, sponsor: null },
    ]);

    const neo = open({ cookie: "rp_play=token_1" });
    const trinity = open({ cookie: "rp_play=token_2" });
    const promo = next<State & { question: { sponsor: unknown } }>(neo, "state", phaseIs("question", 0));
    neo.connect();
    trinity.connect();
    expect((await promo).question).toMatchObject({ index: 0, sponsor });

    const pause = next<State>(neo, "state", phaseIs("pause", 0));
    const promoResult = next<Me>(neo, "me", (m) => m.last?.index === 0);
    expect(await neo.emitWithAck("answer", { index: 0, option: 1 })).toEqual({ ok: true });
    expect(await trinity.emitWithAck("answer", { index: 0, option: 1 })).toEqual({ ok: true });

    // No right answer, only the split; and no points for anybody.
    expect((await pause).reveal).toEqual({ index: 0, correctOption: null, counts: [0, 2] });
    expect((await promoResult).last).toMatchObject({ isCorrect: false, points: 0 });
    expect((await promoResult).me.score).toBe(0);

    // The quiz question after it scores as usual.
    const quiz = next<State>(neo, "state", phaseIs("question", 1));
    await quiz;
    const quizResult = next<Me>(neo, "me", (m) => m.last?.index === 1);
    expect(await neo.emitWithAck("answer", { index: 1, option: 0 })).toEqual({ ok: true });
    expect((await quizResult).me.score).toBeGreaterThan(500);
    expect(mocks.saveAnswers.mock.calls[0][0]).toEqual([
      expect.objectContaining({ questionId: "p0", option: 1, isCorrect: false, points: 0 }),
      expect.objectContaining({ questionId: "p0", option: 1, isCorrect: false, points: 0 }),
    ]);
  });

  it("pushes the manager's start to every socket at once", async () => {
    const later = Date.now() + 60 * 60_000;
    mocks.getGameById.mockResolvedValue(makeGame({ startsAt: later }));

    const neo = open({ cookie: "rp_play=token_1" });
    const first = next<State>(neo, "state");
    neo.connect();
    expect((await first).nextBoundaryAt).toBe(later);

    const soon = Date.now() + 3000;
    mocks.getGameById.mockResolvedValue(makeGame({ startsAt: soon }));
    const moved = next<State>(neo, "state", (state) => state.nextBoundaryAt === soon);
    await refreshLiveGame(GAME_ID);

    await moved;
  });

  it("ends early for the manager, scoring the answers of the open round", async () => {
    const neo = open({ cookie: "rp_play=token_1" });
    const question0 = next<State>(neo, "state", phaseIs("question", 0));
    neo.connect();
    await question0;

    expect(await neo.emitWithAck("answer", { index: 0, option: 1 })).toEqual({ ok: true });
    const ended = next<State>(neo, "state", phaseIs("ended"));
    const result = next<Me>(neo, "me", (m) => m.last?.index === 0);
    await endLiveGame(GAME_ID);

    expect((await ended).top[0].nickname).toBe("neo");
    expect((await result).me.score).toBeGreaterThan(0);
    expect(mocks.saveAnswers.mock.calls[0][0]).toHaveLength(1);
    expect(mocks.saveFinalTop).toHaveBeenCalledTimes(1);
  });
});

describe("who may connect", () => {
  it("refuses a player without a session and a screen with a wrong token", async () => {
    const guest = open();
    const stranger = open({ screen: "X".repeat(24) });
    const noSession = next<Error>(guest, "connect_error");
    const notFound = next<Error>(stranger, "connect_error");
    guest.connect();
    stranger.connect();

    expect((await noSession).message).toBe("no_session");
    expect((await notFound).message).toBe("not_found");
  });

  it("refuses a socket opened from another site", async () => {
    const socket = open({ cookie: "rp_play=token_1", origin: "https://evil.example" });
    const refused = next<Error>(socket, "connect_error");
    socket.connect();

    await refused;
    expect(mocks.getSession).not.toHaveBeenCalled();
  });

  it("lets in the page's own polling, which a browser sends with no Origin", async () => {
    const socket = open({ cookie: "rp_play=token_1", origin: null, polling: true });
    const first = next<State>(socket, "state");
    socket.connect();

    expect((await first).phase).toEqual({ type: "lobby" });
  });

  it("ignores the screen's answers: it only listens", async () => {
    const screen = open({ screen: SCREEN });
    const first = next<State>(screen, "state");
    screen.connect();
    await first;

    await expect(
      screen.timeout(300).emitWithAck("answer", { index: 0, option: 1 }),
    ).rejects.toThrow();
  });
});
