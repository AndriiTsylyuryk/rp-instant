import { randomBytes } from "crypto";
import type { FanGame, FanGamesPage } from "@rp/shared";
import { pb, withPb } from "./pb.js";
import { ClientResponseError } from "pocketbase";

type ParticipantRow = {
  id: string;
  game: string;
  nickname: string;
  session_token: string;
  score: number;
  hidden: boolean;
  fan: string;
  created: string;
};

export type Participant = {
  id: string;
  gameId: string;
  nickname: string;
  score: number;
  hidden: boolean;
  fanId: string | null;
};

function toParticipant(row: ParticipantRow) {
  return {
    id: row.id,
    gameId: row.game,
    nickname: row.nickname,
    score: row.score ?? 0,
    hidden: row.hidden ?? false,
    fanId: row.fan || null,
  };
}

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export type JoinResult =
  | {
      ok: true;
      participant: Participant;
      sessionToken: string;
    }
  | { ok: false; reason: "nickname_taken" };

export async function createParticipant(
  gameId: string,
  nickname: string,
  fanId?: string,
): Promise<JoinResult> {
  const sessionToken = newSessionToken();

  try {
    const row = await withPb(async () =>
      pb.collection("participants").create<ParticipantRow>({
        game: gameId,
        nickname,
        session_token: sessionToken,
        score: 0,
        hidden: false,
        ...(fanId ? { fan: fanId } : {}),
      }),
    );
    return { ok: true, participant: toParticipant(row), sessionToken };
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 400) {
      return { ok: false, reason: "nickname_taken" };
    }
    throw err;
  }
}

export async function getParticipantByToken(
  sessionToken: string,
): Promise<Participant | null> {
  try {
    return await withPb(async () => {
      const row = await pb
        .collection("participants")
        .getFirstListItem<ParticipantRow>(
          pb.filter("session_token = {:t}", { t: sessionToken }),
        );
      return toParticipant(row);
    });
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) return null;
    throw err;
  }
}

export function countParticipants(gameId: string): Promise<number> {
  return withPb(async () => {
    const res = await pb.collection("participants").getList(1, 1, {
      filter: pb.filter("game = {:g} && hidden = false", { g: gameId }),
      fields: "id",
    });
    return res.totalItems;
  });
}

export function getLeaderboard(gameId: string, limit = 10) {
  return withPb(async () => {
    const res = await pb
      .collection("participants")
      .getList<ParticipantRow>(1, limit, {
        filter: pb.filter("game = {:g} && hidden = false", { g: gameId }),
        sort: "-score,created",
        skipTotal: true,
      });
    return res.items.map((row, i) => ({
      rank: i + 1,
      nickname: row.nickname,
      score: row.score ?? 0,
    }));
  });
}

export function getScoreboard(
  gameId: string,
): Promise<Array<{ nickname: string; score: number }>> {
  return withPb(async () => {
    const rows = await pb
      .collection("participants")
      .getFullList<ParticipantRow>({
        filter: pb.filter("game = {:gameId} && hidden != true", { gameId }),
        sort: "-score,created",
        fields: "nickname,score",
      });

    return rows.map((row) => ({
      nickname: row.nickname,
      score: row.score ?? 0,
    }));
  });
}

export function linkParticipantToFan(
  participantId: string,
  fanId: string,
): Promise<unknown> {
  return withPb(() =>
    pb.collection("participants").update(participantId, { fan: fanId }),
  );
}

export function revokeParticipantSession(
  participantId: string,
): Promise<unknown> {
  return withPb(() =>
    pb
      .collection("participants")
      .update(participantId, { session_token: newSessionToken() }),
  );
}

type FanGameRow = {
  id: string;
  game: string;
  nickname: string;
  score: number;
  hidden: boolean;
  created: string;
  expand?: {
    game?: {
      id: string;
      title: string;
      status: FanGame["status"];
      starts_at: string;
      ended_at: string;
    };
  };
};

async function countByFilter(filter: string): Promise<number> {
  const res = await withPb(() =>
    pb.collection("participants").getList(1, 1, { filter, fields: "id" }),
  );
  return res.totalItems;
}

// Ended games no longer change, so rank/players per (game, score) is computed once.
const endedRanks = new Map<string, Promise<{ rank: number; players: number }>>();
const MAX_ENDED_RANKS = 5000;

export function endedRank(gameId: string, score: number) {
  const key = `${gameId}:${score}`;
  let hit = endedRanks.get(key);
  if (!hit) {
    hit = Promise.all([
      countByFilter(
        pb.filter("game = {:g} && hidden != true && score > {:s}", {
          g: gameId,
          s: score,
        }),
      ),
      countByFilter(
        pb.filter("game = {:g} && hidden != true", { g: gameId }),
      ),
    ]).then(([better, total]) => ({ rank: better + 1, players: total }));
    hit.catch(() => endedRanks.delete(key));
    endedRanks.set(key, hit);
    if (endedRanks.size > MAX_ENDED_RANKS) {
      endedRanks.delete(endedRanks.keys().next().value!);
    }
  }
  return hit;
}

export async function listFanGames(
  fanId: string,
  page: number,
  perPage: number,
): Promise<FanGamesPage> {
  const res = await withPb(() =>
    pb.collection("participants").getList<FanGameRow>(page, perPage, {
      filter: pb.filter("fan = {:fanId}", { fanId }),
      sort: "-created",
      expand: "game",
      fields:
        "id,game,nickname,score,hidden,created," +
        "expand.game.id,expand.game.title,expand.game.status," +
        "expand.game.starts_at,expand.game.ended_at",
    }),
  );

  const items = await Promise.all(
    res.items.map(async (row): Promise<FanGame> => {
      const game = row.expand?.game;
      const score = row.score ?? 0;
      const ended = game?.status === "ended";

      let rank: number | null = null;
      let players: number | null = null;
      if (ended && !row.hidden) {
        ({ rank, players } = await endedRank(row.game, score));
      }

      return {
        gameId: row.game,
        title: game?.title ?? "",
        status: game?.status ?? "ended",
        playedAt: game?.ended_at || game?.starts_at || row.created || null,
        nickname: row.nickname,
        score,
        rank,
        players,
      };
    }),
  );

  return { items, page: res.page, totalPages: res.totalPages };
}
