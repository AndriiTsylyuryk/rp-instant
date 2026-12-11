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
  stadium: string | null;
  join_code: string | null;
  status: GameStatus;
  starts_at: string;
  lobby_minutes: number | null;
  screen_token: string | null;
  final_top: LeaderboardRow[] | null;
  ended_at: string | null;
};

export type AdminGame = {
  id: string;
  clubId: string;
  title: string;
  homeTeam: string;
  opponent: string;
  stadium: string;
  status: GameStatus;
  code: string;
  startsAt: number | null;
  lobbyMinutes: number | null;
  screenToken: string;
  finalTop: LeaderboardRow[] | null;
  endedAt: number | null;
};

export type AdminGameSummary = Pick<
  AdminGame,
  | "id"
  | "title"
  | "homeTeam"
  | "opponent"
  | "stadium"
  | "status"
  | "code"
  | "startsAt"
>;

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

function toAdminGame(row: AdminGameRow): AdminGame {
  return {
    id: row.id,
    clubId: row.club,
    title: row.title,
    homeTeam: row.home_team ?? "",
    opponent: row.opponent ?? "",
    stadium: row.stadium ?? "",
    status: row.status,
    code: row.join_code ?? "",
    startsAt: row.starts_at ? new Date(row.starts_at).getTime() : null,
    lobbyMinutes: row.lobby_minutes || null,
    screenToken: row.screen_token ?? "",
    finalTop: row.status === "ended" ? (row.final_top ?? []) : null,
    endedAt: row.ended_at ? new Date(row.ended_at).getTime() : null,
  };
}

function isNotFound(err: unknown): boolean {
  return err instanceof ClientResponseError && err.status === 404;
}

export async function listClubGames(
  clubId: string,
  page: number,
  perPage: number,
): Promise<Page<AdminGameSummary>> {
  const res = await withPb(() =>
    pb.collection("games").getList<AdminGameRow>(page, perPage, {
      filter: pb.filter("club = {:clubId}", { clubId }),
      sort: "-created",
      fields:
        "id,title,home_team,opponent,stadium,status,join_code,starts_at",
    }),
  );

  return {
    items: res.items.map((row) => {
      const game = toAdminGame(row);
      return {
        id: game.id,
        title: game.title,
        homeTeam: game.homeTeam,
        opponent: game.opponent,
        stadium: game.stadium,
        status: game.status,
        code: game.code,
        startsAt: game.startsAt,
      };
    }),
    page: res.page,
    totalPages: res.totalPages,
    totalItems: res.totalItems,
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

function toPbDate(ms: number | null): string {
  return ms === null ? "" : new Date(ms).toISOString();
}

export async function createDraftGame(input: {
  clubId: string;
  locale: "et" | "en";
  title: string;
  homeTeam: string;
  opponent: string;
  stadium: string;
  startsAt: number | null;
}): Promise<AdminGame> {
  const row = await withPb(() =>
    pb.collection("games").create<AdminGameRow>({
      club: input.clubId,
      locale: input.locale,
      title: input.title,
      home_team: input.homeTeam,
      opponent: input.opponent,
      stadium: input.stadium,
      starts_at: toPbDate(input.startsAt),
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
    stadium?: string;
    startsAt?: number | null;
  },
): Promise<AdminGame> {
  const data: Record<string, unknown> = {};
  if (patch.title !== undefined) data.title = patch.title;
  if (patch.homeTeam !== undefined) data.home_team = patch.homeTeam;
  if (patch.opponent !== undefined) data.opponent = patch.opponent;
  if (patch.stadium !== undefined) data.stadium = patch.stadium;
  if (patch.startsAt !== undefined) {
    data.starts_at = toPbDate(patch.startsAt);
  }

  const row = await withPb(() =>
    pb.collection("games").update<AdminGameRow>(id, data),
  );
  return toAdminGame(row);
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
