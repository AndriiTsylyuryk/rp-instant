import { ClientResponseError } from "pocketbase";
import { retry } from "../retry.js";
import { getClubGame } from "./admin-games.js";
import { getGameStats } from "./game-stats.js";
import { pb, withPb } from "./pb.js";

export const MAX_ANALYTICS_GAMES = 200;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 500;

export type QuestionStat = {
  position: number;
  text: string;
  answered: number;
  right: number;
};

/** How the answers to a promo split: `counts[i]` players picked `options[i]`. */
export type PromoStat = {
  text: string;
  sponsorName: string;
  options: string[];
  counts: number[];
};

type StatsRow = {
  id: string;
  game: string;
  played: number;
  signed_up: number;
  right_total: number;
  question_count: number;
  questions: QuestionStat[] | null;
  promos: PromoStat[] | null;
  expand?: { game?: { opponent?: string; starts_at?: string; attendance?: number } };
};

const count = (collection: string, filter: string) =>
  withPb(async () => {
    const res = await pb.collection(collection).getList(1, 1, {
      filter,
      fields: "id",
    });
    return res.totalItems;
  });

async function findRow(gameId: string): Promise<StatsRow | null> {
  try {
    return await withPb(() =>
      pb
        .collection("game_stats")
        .getFirstListItem<StatsRow>(pb.filter("game = {:gameId}", { gameId }), {
          expand: "game",
          fields: "*,expand.game.opponent,expand.game.starts_at",
        }),
    );
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) return null;
    throw err;
  }
}

async function upsert(gameId: string, data: Record<string, unknown>) {
  const existing = await findRow(gameId);
  if (existing) {
    await withPb(() => pb.collection("game_stats").update(existing.id, data));
    return;
  }
  try {
    await withPb(() => pb.collection("game_stats").create({ game: gameId, ...data }));
  } catch (err) {
    const raced = await findRow(gameId);
    if (!raced) throw err;
    await withPb(() => pb.collection("game_stats").update(raced.id, data));
  }
}

async function questionStats(gameId: string): Promise<QuestionStat[]> {
  const rows = await withPb(() =>
    pb.collection("quiz_questions").getFullList<{
      id: string;
      position: number;
      text: string;
    }>({
      filter: pb.filter("quiz.game = {:gameId} && kind != 'promo'", { gameId }),
      sort: "quiz.position,position,created",
      fields: "id,position,text",
    }),
  );
  return Promise.all(
    rows.map(async (row, i) => {
      const base = "participant.hidden = false && quiz_question = {:q}";
      const [answered, right] = await Promise.all([
        count("answers", pb.filter(base, { q: row.id })),
        count("answers", pb.filter(`${base} && is_correct = true`, { q: row.id })),
      ]);
      return { position: i + 1, text: row.text, answered, right };
    }),
  );
}

async function promoStats(gameId: string): Promise<PromoStat[]> {
  const rows = await withPb(() =>
    pb.collection("quiz_questions").getFullList<{
      id: string;
      text: string;
      options: unknown;
      sponsor_name: string | null;
    }>({
      filter: pb.filter("quiz.game = {:gameId} && kind = 'promo'", { gameId }),
      sort: "position,created",
      fields: "id,text,options,sponsor_name",
    }),
  );
  return Promise.all(
    rows.map(async (row) => {
      const options = Array.isArray(row.options) ? row.options.map(String) : [];
      const counts = await Promise.all(
        options.map((_, option) =>
          count(
            "answers",
            pb.filter("participant.hidden = false && quiz_question = {:q} && option = {:option}", {
              q: row.id,
              option,
            }),
          ),
        ),
      );
      return { text: row.text, sponsorName: row.sponsor_name ?? "", options, counts };
    }),
  );
}

// shortcut: MVP only. This table exists because PocketBase has no GROUP BY, so totals are saved once at game end. Still to do: backfill games that ended earlier, retry a failed save later, cap the late sign-up refresh to the sign-up count, and keep the newest games when there are over 200.
export async function saveGameStats(gameId: string, clubId: string): Promise<void> {
  const game = await getClubGame(gameId, clubId);
  if (!game) return;
  const [stats, questions, promos] = await Promise.all([
    getGameStats(game),
    questionStats(gameId),
    promoStats(gameId),
  ]);
  await upsert(gameId, {
    club: clubId,
    played: stats.played,
    signed_up: stats.newSignups,
    right_total: stats.correctAnswers,
    question_count: questions.length,
    questions,
    promos,
  });
}

export const saveGameStatsWithRetry = (gameId: string, clubId: string) =>
  retry(() => saveGameStats(gameId, clubId), ATTEMPTS, RETRY_DELAY_MS);

export async function refreshGameSignups(gameId: string, clubId: string): Promise<void> {
  const row = await findRow(gameId);
  if (!row) return;
  const game = await getClubGame(gameId, clubId);
  if (!game) return;
  const { newSignups } = await getGameStats(game);
  await withPb(() =>
    pb.collection("game_stats").update(row.id, { signed_up: newSignups }),
  );
}

export type AnalyticsGame = {
  gameId: string;
  opponent: string;
  startsAt: number | null;
  played: number;
  signedUp: number;
  rightTotal: number;
  questionCount: number;
  /** What the manager typed in after the game; null until then (or while the column is missing). */
  attendance: number | null;
};

export async function getAnalytics(
  clubId: string,
  range: { from?: number; to?: number },
) {
  const conditions = ["club = {:clubId}"];
  const params: Record<string, unknown> = { clubId };
  if (range.from !== undefined) {
    conditions.push("game.starts_at >= {:from}");
    params.from = new Date(range.from);
  }
  if (range.to !== undefined) {
    conditions.push("game.starts_at <= {:to}");
    params.to = new Date(range.to);
  }

  const [res, cameBack] = await Promise.all([
    withPb(() =>
      pb.collection("game_stats").getList<StatsRow>(1, MAX_ANALYTICS_GAMES, {
        filter: pb.filter(conditions.join(" && "), params),
        sort: "game.starts_at",
        expand: "game",
        fields:
          "game,played,signed_up,right_total,question_count,expand.game.opponent,expand.game.starts_at,expand.game.attendance",
      }),
    ),
    count("fan_club_stats", pb.filter("club = {:clubId} && games >= 2", { clubId })),
  ]);

  return {
    games: res.items.map(
      (row): AnalyticsGame => ({
        gameId: row.game,
        opponent: row.expand?.game?.opponent ?? "",
        startsAt: row.expand?.game?.starts_at
          ? Date.parse(row.expand.game.starts_at) || null
          : null,
        played: row.played ?? 0,
        signedUp: row.signed_up ?? 0,
        rightTotal: row.right_total ?? 0,
        questionCount: row.question_count ?? 0,
        attendance: row.expand?.game?.attendance || null,
      }),
    ),
    truncated: res.totalItems > MAX_ANALYTICS_GAMES,
    cameBack,
  };
}

export async function getGameQuestions(gameId: string, clubId: string) {
  const row = await findRow(gameId);
  if (!row) return null;
  const game = await getClubGame(gameId, clubId);
  if (!game) return null;
  return {
    gameId,
    opponent: game.opponent,
    played: row.played ?? 0,
    questions: row.questions ?? [],
    promos: row.promos ?? [],
  };
}
