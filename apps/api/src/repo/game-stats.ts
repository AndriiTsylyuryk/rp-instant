import { GUEST_RESULTS_TTL_MS } from "../game-lifecycle.js";
import type { AdminGame } from "./admin-games.js";
import { pb, withPb } from "./pb.js";

const SIGNUP_LEAD_MS = 60 * 60 * 1000;

export type GameStats = {
  played: number;
  newSignups: number;
  anonymous: number;
  returningFans: number;
  correctAnswers: number;
  winnerCorrect: number | null;
};

const count = (collection: string, filter: string) =>
  withPb(async () => {
    const res = await pb.collection(collection).getList(1, 1, {
      filter,
      fields: "id",
    });
    return res.totalItems;
  });

// shortcut: no (game, is_correct) index on answers, so the answer counts scan the table; add one (or store the counts at game end) when games reach ~2000 players.
export async function getGameStats(game: AdminGame): Promise<GameStats> {
  const from = new Date((game.startsAt ?? game.endedAt ?? 0) - SIGNUP_LEAD_MS);
  const to = new Date((game.endedAt ?? Date.now()) + GUEST_RESULTS_TTL_MS);
  const gameId = game.id;

  const [played, linked, newSignups, correctAnswers, winner] = await Promise.all([
    count("participants", pb.filter("game = {:gameId} && hidden = false", { gameId })),
    count("participants", pb.filter("game = {:gameId} && hidden = false && fan != ''", { gameId })),
    count(
      "participants",
      pb.filter(
        "game = {:gameId} && hidden = false && fan != '' && fan.created >= {:from} && fan.created <= {:to}",
        { gameId, from, to },
      ),
    ),
    count(
      "answers",
      pb.filter(
        "game = {:gameId} && is_correct = true && participant.hidden = false",
        { gameId },
      ),
    ),
    withPb(async () => {
      const res = await pb.collection("participants").getList(1, 1, {
        filter: pb.filter("game = {:gameId} && hidden = false", { gameId }),
        sort: "-score,created",
        fields: "id",
        skipTotal: true,
      });
      return res.items[0]?.id ?? null;
    }),
  ]);

  const winnerCorrect = winner
    ? await count(
        "answers",
        pb.filter("participant = {:winner} && is_correct = true", { winner }),
      )
    : null;

  // A returning fan already had an account before the sign-up window opened.
  return {
    played,
    newSignups,
    anonymous: played - linked,
    returningFans: linked - newSignups,
    correctAnswers,
    winnerCorrect,
  };
}
