import { ClientResponseError } from "pocketbase";
import type { FanSort } from "../admin/validation.js";
import { retry } from "../retry.js";
import { endedRank } from "./participants.js";
import { pb, withPb } from "./pb.js";

const CONCURRENCY = 5;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 500;
const REGULAR_GAMES = 3;

type StatsRow = {
  id: string;
  fan: string;
  games: number;
  points: number;
  best_finish: number;
  first_played_at: string;
  last_played_at: string;
  expand?: { fan?: { nickname: string } };
};

type PlayedRow = {
  id: string;
  game: string;
  score: number;
  expand?: {
    game?: {
      opponent?: string;
      starts_at?: string;
      ended_at?: string;
    };
  };
};

export type FanListItem = {
  id: string;
  nickname: string;
  joinedAt: number | null;
  lastPlayedAt: number | null;
  games: number;
  points: number;
  bestFinish: number | null;
};

export type FanGameRow = {
  gameId: string;
  opponent: string;
  playedAt: number | null;
  right: number;
  questions: number;
  points: number;
  finish: number | null;
  players: number | null;
};

export type FanDetail = {
  fan: {
    id: string;
    nickname: string;
    joinedAt: number | null;
    games: number;
    points: number;
    rank: number;
    right: number;
    questions: number;
  };
  games: FanGameRow[];
};

const toMs = (value: string | undefined) =>
  value ? Date.parse(value) || null : null;

const count = (collection: string, filter: string) =>
  withPb(async () => {
    const res = await pb.collection(collection).getList(1, 1, {
      filter,
      fields: "id",
    });
    return res.totalItems;
  });

const playedFilter = (fanId: string, clubId: string) =>
  pb.filter(
    "fan = {:fanId} && hidden = false && game.club = {:clubId} && game.status = {:ended}",
    { fanId, clubId, ended: "ended" },
  );

async function findStats(fanId: string, clubId: string) {
  try {
    return await withPb(() =>
      pb.collection("fan_club_stats").getFirstListItem<StatsRow>(
        pb.filter("fan = {:fanId} && club = {:clubId}", { fanId, clubId }),
        { expand: "fan", fields: "*,expand.fan.nickname" },
      ),
    );
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) return null;
    throw err;
  }
}

export async function recomputeFanClubStats(
  fanId: string,
  clubId: string,
): Promise<void> {
  const rows = await withPb(() =>
    pb.collection("participants").getFullList<PlayedRow>({
      filter: playedFilter(fanId, clubId),
      expand: "game",
      fields: "game,score,expand.game.starts_at,expand.game.ended_at",
    }),
  );
  if (rows.length === 0) return;

  const ranks = await Promise.all(
    rows.map((row) => endedRank(row.game, row.score ?? 0)),
  );
  const dates = rows
    .map((row) =>
      toMs(row.expand?.game?.ended_at || row.expand?.game?.starts_at),
    )
    .filter((ms): ms is number => ms !== null);

  const data = {
    fan: fanId,
    club: clubId,
    games: rows.length,
    points: rows.reduce((sum, row) => sum + (row.score ?? 0), 0),
    best_finish: Math.min(...ranks.map((r) => r.rank)),
    first_played_at: dates.length ? new Date(Math.min(...dates)).toISOString() : "",
    last_played_at: dates.length ? new Date(Math.max(...dates)).toISOString() : "",
  };

  const existing = await findStats(fanId, clubId);
  if (existing) {
    await withPb(() => pb.collection("fan_club_stats").update(existing.id, data));
    return;
  }
  try {
    await withPb(() => pb.collection("fan_club_stats").create(data));
  } catch (err) {
    const raced = await findStats(fanId, clubId);
    if (!raced) throw err;
    await withPb(() => pb.collection("fan_club_stats").update(raced.id, data));
  }
}

// shortcut: MVP only. Runs in the background with a few retries and no queue, so an API restart mid-way loses the rest; add a job queue or a retry sweep once clubs rely on these numbers.
export async function updateFanStatsForGame(
  gameId: string,
  clubId: string,
): Promise<void> {
  const rows = await withPb(() =>
    pb.collection("participants").getFullList<{ fan: string }>({
      filter: pb.filter("game = {:gameId} && hidden = false && fan != ''", {
        gameId,
      }),
      fields: "fan",
    }),
  );

  const failed: string[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < rows.length) {
        const fanId = rows[next++].fan;
        try {
          await retry(
            () => recomputeFanClubStats(fanId, clubId),
            ATTEMPTS,
            RETRY_DELAY_MS,
          );
        } catch {
          failed.push(fanId);
        }
      }
    }),
  );
  if (failed.length > 0) {
    throw new Error(`fan stats failed for ${failed.length} fans: ${failed.join(",")}`);
  }
}

export async function listClubFans(
  clubId: string,
  opts: {
    page: number;
    perPage: number;
    filter: "everyone" | "regulars" | "last";
    q?: string;
    sort: FanSort;
    order: "asc" | "desc";
  },
) {
  const conditions = ["club = {:clubId}"];
  const params: Record<string, unknown> = { clubId };

  if (opts.filter === "regulars") {
    conditions.push("games >= {:regular}");
    params.regular = REGULAR_GAMES;
  }
  if (opts.filter === "last") {
    const last = await withPb(() =>
      pb.collection("games").getList<{ ended_at: string }>(1, 1, {
        filter: pb.filter("club = {:clubId} && status = {:ended}", {
          clubId,
          ended: "ended",
        }),
        sort: "-ended_at",
        fields: "ended_at",
        skipTotal: true,
      }),
    );
    const endedAt = last.items[0]?.ended_at;
    if (!endedAt) {
      return { items: [], page: opts.page, totalPages: 1, totalItems: 0 };
    }
    conditions.push("last_played_at >= {:lastGame}");
    params.lastGame = new Date(endedAt);
  }
  if (opts.q) {
    conditions.push("fan.nickname ~ {:q}");
    params.q = opts.q;
  }

  const res = await withPb(() =>
    pb.collection("fan_club_stats").getList<StatsRow>(opts.page, opts.perPage, {
      filter: pb.filter(conditions.join(" && "), params),
      sort: `${opts.order === "asc" ? "" : "-"}${opts.sort},id`,
      expand: "fan",
      fields:
        "id,fan,games,points,best_finish,first_played_at,last_played_at,expand.fan.nickname",
    }),
  );

  return {
    items: res.items.map(
      (row): FanListItem => ({
        id: row.fan,
        nickname: row.expand?.fan?.nickname ?? "",
        joinedAt: toMs(row.first_played_at),
        lastPlayedAt: toMs(row.last_played_at),
        games: row.games ?? 0,
        points: row.points ?? 0,
        bestFinish: row.best_finish || null,
      }),
    ),
    page: res.page,
    totalPages: res.totalPages,
    totalItems: res.totalItems,
  };
}

export async function getFanDetail(
  fanId: string,
  clubId: string,
): Promise<FanDetail | null> {
  const stats = await findStats(fanId, clubId);
  if (!stats) return null;

  const [rank, played] = await Promise.all([
    count(
      "fan_club_stats",
      pb.filter("club = {:clubId} && points > {:points}", {
        clubId,
        points: stats.points ?? 0,
      }),
    ),
    withPb(() =>
      pb.collection("participants").getFullList<PlayedRow>({
        filter: playedFilter(fanId, clubId),
        expand: "game",
        sort: "-game.starts_at",
        fields:
          "id,game,score,expand.game.opponent,expand.game.starts_at,expand.game.ended_at",
      }),
    ),
  ]);

  const games = await Promise.all(
    played.map(async (row): Promise<FanGameRow> => {
      const game = row.expand?.game;
      const [right, questions, place] = await Promise.all([
        count(
          "answers",
          pb.filter("participant = {:id} && is_correct = true", { id: row.id }),
        ),
        count("quiz_questions", pb.filter("quiz.game = {:g}", { g: row.game })),
        endedRank(row.game, row.score ?? 0),
      ]);
      return {
        gameId: row.game,
        opponent: game?.opponent ?? "",
        playedAt: toMs(game?.ended_at || game?.starts_at),
        right,
        questions,
        points: row.score ?? 0,
        finish: place.rank,
        players: place.players,
      };
    }),
  );

  return {
    fan: {
      id: fanId,
      nickname: stats.expand?.fan?.nickname ?? "",
      joinedAt: toMs(stats.first_played_at),
      games: stats.games ?? 0,
      points: stats.points ?? 0,
      rank: rank + 1,
      right: games.reduce((sum, g) => sum + g.right, 0),
      questions: games.reduce((sum, g) => sum + g.questions, 0),
    },
    games,
  };
}
