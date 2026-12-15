import type { LeaderboardRow, Schedule } from "@rp/shared";
import { ClientResponseError } from "pocketbase";
import type { QuestionInput } from "../admin/validation.js";
import { logger } from "../logger.js";
import { pb, withPb } from "./pb.js";


type GameStatus = "draft" | "lobby" | "live" | "ended" | "cancelled";

type AdminGameRow = {
  id: string;
  club: string;
  title: string;
  home_team: string | null;
  opponent: string | null;
  join_code: string | null;
  status: GameStatus;
  starts_at: string;
  manual_start: boolean;
  lobby_minutes: number | null;
  screen_token: string | null;
  schedule: Schedule | null;
  final_top: LeaderboardRow[] | null;
  ended_at: string | null;
  attendance: number | null;
};

export type AdminGame = {
  id: string;
  clubId: string;
  title: string;
  homeTeam: string;
  opponent: string;
  status: GameStatus;
  code: string;
  /** When the game starts; null while the manager has yet to start it by hand. */
  startsAt: number | null;
  /** The day the game is planned for (noon, for a manual game). For display and order only. */
  date: number;
  lobbyMinutes: number | null;
  screenToken: string;
  finalTop: LeaderboardRow[] | null;
  endedAt: number | null;
  /** People in the arena, typed in by the manager after the game; null until then. */
  attendance: number | null;
};

export type AdminGameSummary = Pick<
  AdminGame,
  | "id"
  | "title"
  | "homeTeam"
  | "opponent"
  | "status"
  | "code"
  | "startsAt"
  | "date"
  | "screenToken"
> & {
  /** From the schedule saved at publish, so null for a draft. */
  questionCount: number | null;
  /** How long the quiz itself runs (the countdown before it is not counted); null for a draft. */
  durationMs: number | null;
  /** Players of an ended game; null for the rest, and for games that ended before `game_stats`. */
  played: number | null;
};

export type AdminQuestion = {
  id: string;
  position: number;
  text: string;
  options: string[];
  correctOption: number;
  bankId: string | null;
};

export type Page<T> = {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
};

/** The finished games the Games screen lists; the rest are in Analytics. */
const PREVIOUS_SHOWN = 5;

export type GamesOverview = {
  /** Every game still to be played, the nearest day first. */
  upcoming: AdminGameSummary[];
  /** The latest finished games, the newest first. */
  previous: AdminGameSummary[];
  /** All the finished games; `previous` holds only the latest few. */
  previousTotal: number;
};

function toAdminGame(row: AdminGameRow): AdminGame {
  const date = row.starts_at ? new Date(row.starts_at).getTime() : 0;
  return {
    id: row.id,
    clubId: row.club,
    title: row.title,
    homeTeam: row.home_team ?? "",
    opponent: row.opponent ?? "",
    status: row.status,
    code: row.join_code ?? "",
    // A manual game's starts_at is only its planned day, never a start time (see repo/games.ts).
    startsAt: row.manual_start || !date ? null : date,
    date,
    lobbyMinutes: row.lobby_minutes || null,
    screenToken: row.screen_token ?? "",
    finalTop: row.status === "ended" ? (row.final_top ?? []) : null,
    endedAt: row.ended_at ? new Date(row.ended_at).getTime() : null,
    attendance: row.attendance || null,
  };
}

function isNotFound(err: unknown): boolean {
  return err instanceof ClientResponseError && err.status === 404;
}

function toSummary(row: AdminGameRow, played: number | null): AdminGameSummary {
  const { id, title, homeTeam, opponent, status, code, startsAt, date, screenToken } =
    toAdminGame(row);
  return {
    id,
    title,
    homeTeam,
    opponent,
    status,
    code,
    startsAt,
    date,
    screenToken,
    questionCount: row.schedule?.questionCount ?? null,
    durationMs: row.schedule?.endsAt ?? null,
    played,
  };
}

/**
 * The Games screen: every game still to be played (drafts and games waiting for a manual start
 * sit among them by their planned day), then the latest finished ones. PocketBase filters and
 * sorts, so only the games that are shown are read. shortcut: all the unfinished games are
 * read, because the screen lists them all; fine while a club has tens of them, page them when
 * one has thousands.
 */
export async function listClubGames(clubId: string): Promise<GamesOverview> {
  const fields =
    "id,title,home_team,opponent,status,join_code,starts_at,manual_start,screen_token,schedule";
  const [upcoming, previous] = await Promise.all([
    withPb(() =>
      pb.collection("games").getFullList<AdminGameRow>({
        filter: pb.filter("club = {:clubId} && status != 'ended' && status != 'cancelled'", {
          clubId,
        }),
        sort: "starts_at,-created",
        fields,
      }),
    ),
    withPb(() =>
      pb.collection("games").getList<AdminGameRow>(1, PREVIOUS_SHOWN, {
        filter: pb.filter("club = {:clubId} && (status = 'ended' || status = 'cancelled')", {
          clubId,
        }),
        sort: "-starts_at,-created",
        fields,
      }),
    ),
  ]);

  // Players are known only for a finished game, so only the listed ones are looked up.
  const params: Record<string, unknown> = {};
  const anyGame = previous.items
    .map((row, i) => {
      params[`g${i}`] = row.id;
      return `game = {:g${i}}`;
    })
    .join(" || ");
  const stats =
    previous.items.length === 0
      ? []
      : await withPb(() =>
          pb.collection("game_stats").getFullList<{ game: string; played: number | null }>({
            filter: pb.filter(anyGame, params),
            fields: "game,played",
          }),
        );
  const played = new Map(stats.map((row) => [row.game, row.played ?? 0]));

  return {
    upcoming: upcoming.map((row) => toSummary(row, null)),
    previous: previous.items.map((row) => toSummary(row, played.get(row.id) ?? null)),
    previousTotal: previous.totalItems,
  };
}

export async function getClubGame(
  id: string,
  clubId: string,
): Promise<AdminGame | null> {
  try {
    const row = await withPb(() =>
      pb.collection("games").getOne<AdminGameRow>(id),
    );
    return row.club === clubId ? toAdminGame(row) : null;
  } catch (err) {
    if (isNotFound(err)) return null;
    throw err;
  }
}

let manualStartReady = false;

/**
 * Without games.manual_start (its migration not applied yet) PocketBase drops the flag silently,
 * and a game meant to be started by hand would be saved as one that starts at its planned day.
 * Fail loudly instead; checked once, the first time a flag is written.
 */
async function assertManualStartColumn(): Promise<void> {
  if (manualStartReady) return;
  const games = await withPb(() => pb.collections.getOne("games"));
  if (!games.fields.some((field) => field.name === "manual_start")) {
    throw new Error(
      "games.manual_start is missing: restart PocketBase to apply its migrations",
    );
  }
  manualStartReady = true;
}

export async function createDraftGame(input: {
  clubId: string;
  locale: "et" | "en";
  title: string;
  homeTeam: string;
  opponent: string;
  startsAt: number;
  /** The manager starts it by hand: `startsAt` is then only the planned day. */
  manual: boolean;
}): Promise<AdminGame> {
  await assertManualStartColumn();
  const row = await withPb(() =>
    pb.collection("games").create<AdminGameRow>({
      club: input.clubId,
      locale: input.locale,
      title: input.title,
      home_team: input.homeTeam,
      opponent: input.opponent,
      starts_at: new Date(input.startsAt).toISOString(),
      manual_start: input.manual,
      status: "draft",
      // required in PB (1..30); the real value is set on publish
      lobby_minutes: 1,
    }),
  );
  return toAdminGame(row);
}

export async function updateGameFields(
  id: string,
  patch: {
    title?: string;
    homeTeam?: string;
    opponent?: string;
    startsAt?: number;
    manual?: boolean;
  },
): Promise<AdminGame> {
  const data: Record<string, unknown> = {};
  if (patch.title !== undefined) data.title = patch.title;
  if (patch.homeTeam !== undefined) data.home_team = patch.homeTeam;
  if (patch.opponent !== undefined) data.opponent = patch.opponent;
  if (patch.startsAt !== undefined) {
    data.starts_at = new Date(patch.startsAt).toISOString();
  }
  if (patch.manual !== undefined) {
    await assertManualStartColumn();
    data.manual_start = patch.manual;
  }

  const row = await withPb(() =>
    pb.collection("games").update<AdminGameRow>(id, data),
  );
  return toAdminGame(row);
}

export async function setAttendance(id: string, attendance: number): Promise<void> {
  const row = await withPb(() =>
    pb.collection("games").update<{ attendance?: number }>(id, { attendance }),
  );
  // PocketBase drops a field it does not know without a word: its migration has not run yet.
  if (row.attendance !== attendance) {
    throw new Error("games.attendance is missing: restart PocketBase to apply its migrations");
  }
}

export async function updateGameSchedule(
  id: string,
  schedule: Schedule,
): Promise<void> {
  await withPb(() => pb.collection("games").update(id, { schedule }));
}

export async function tryPublishGame(
  id: string,
  input: { code: string; schedule: Schedule; lobbyMinutes: number },
): Promise<"ok" | "code_taken"> {
  try {
    await withPb(() =>
      pb.collection("games").update(id, {
        join_code: input.code,
        schedule: input.schedule,
        lobby_minutes: input.lobbyMinutes,
        status: "lobby",
      }),
    );
    return "ok";
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 400) {
      const data = err.response?.data as
        | Record<string, { code?: string }>
        | undefined;
      if (data?.join_code?.code === "validation_not_unique") {
        return "code_taken";
      }
    }
    throw err;
  }
}


type QuizRow = { id: string };

type QuestionRow = {
  id: string;
  position: number;
  text: string;
  options: unknown;
  correct_option: number | null;
  source: string | null;
};

function toAdminQuestion(row: QuestionRow): AdminQuestion {
  return {
    id: row.id,
    position: row.position,
    text: row.text,
    options: Array.isArray(row.options) ? row.options.map(String) : [],
    correctOption: row.correct_option ?? 0,
    bankId: row.source || null,
  };
}

async function findQuizId(gameId: string): Promise<string | null> {
  const quizzes = await withPb(() =>
    pb.collection("quizzes").getList<QuizRow>(1, 1, {
      filter: pb.filter("game = {:gameId}", { gameId }),
      sort: "position,created",
      fields: "id",
    }),
  );
  return quizzes.items[0]?.id ?? null;
}


export async function getGameQuestionsAdmin(
  gameId: string,
): Promise<AdminQuestion[]> {
  const rows = await withPb(() =>
    pb.collection("quiz_questions").getFullList<QuestionRow>({
      filter: pb.filter("quiz.game = {:gameId}", { gameId }),
      sort: "position,created",
      fields: "id,position,text,options,correct_option,source",
    }),
  );
  return rows.map(toAdminQuestion);
}

export async function replaceGameQuestions(
  gameId: string,
  questions: QuestionInput[],
): Promise<void> {
  let quizId = await findQuizId(gameId);
  if (!quizId) {
    const created = await withPb(() =>
      pb
        .collection("quizzes")
        .create<QuizRow>({ game: gameId, position: 1, title: "" }),
    );
    quizId = created.id;
  }
  const quiz = quizId;

  const existing = await withPb(() =>
    pb.collection("quiz_questions").getFullList<{ id: string }>({
      filter: pb.filter("quiz = {:quiz}", { quiz }),
      sort: "position,created",
      fields: "id",
    }),
  );


  if (questions.length === 0 && existing.length === 0) return;
  await withPb((client) => {
    const batch = client.createBatch();
    const rows = batch.collection("quiz_questions");
    for (const [index, question] of questions.entries()) {
      const data = {
        quiz,
        // 1-based: PocketBase treats 0 as blank in a required number field.
        position: index + 1,
        kind: "quiz",
        text: question.text,
        options: question.options,
        correct_option: question.correctOption,
        source: question.bankId ?? "",
      };
      const row = existing[index];
      if (row) rows.update(row.id, data);
      else rows.create(data);
    }
    for (const row of existing.slice(questions.length)) rows.delete(row.id);
    return batch.send();
  });
}

/**
 * Deletes a game with its questions. Quizzes, participants, answers and stats go with the
 * game (cascade), but quiz_questions only lose their quiz link, so they are removed here.
 */
export async function deleteGame(id: string): Promise<void> {
  const quizId = await findQuizId(id);
  if (quizId) {
    const rows = await withPb(() =>
      pb.collection("quiz_questions").getFullList<{ id: string }>({
        filter: pb.filter("quiz = {:quizId}", { quizId }),
        fields: "id",
      }),
    );
    if (rows.length > 0) {
      await withPb((client) => {
        const batch = client.createBatch();
        for (const row of rows) batch.collection("quiz_questions").delete(row.id);
        return batch.send();
      });
    }
  }
  await withPb(() => pb.collection("games").delete(id));
}

export async function markBankUsed(bankIds: string[]): Promise<void> {
  if (bankIds.length === 0) return;
  const now = new Date().toISOString();
  try {
    await withPb((client) => {
      const batch = client.createBatch();
      for (const id of bankIds) {
        batch
          .collection("question_bank")
          .update(id, { "used_count+": 1, last_used_at: now });
      }
      return batch.send();
    });
  } catch (err) {
    logger.error({ err, bankIds }, "markBankUsed failed");
  }
}
