import { KEEP_POINTS_MS, REVEAL_MS, WINNER_MS } from "./constants.js";
import type { Schedule } from "./types.js";

/** What the big screen shows after a question closes and after the game. */
export type ScreenStep =
  | { type: "reveal"; index: number }
  | { type: "top"; index: number }
  | { type: "winner" }
  | { type: "keep-points" }
  | { type: "ad" };

/**
 * The big-screen step at `now` and the time it ends (null: it never does), all in server
 * time. Null while the lobby or a question is on. The steps have no phase of their own,
 * so the server never announces them: the screen works them out from the schedule, the
 * same way it works out the phase.
 *
 * `endedAt` is when the game was ended, if it was: the manager can end it early, and then
 * the winner starts at that moment, not at the end of the schedule.
 */
export function screenStepAt(
  schedule: Schedule,
  startsAt: number,
  now: number,
  endedAt: number | null = null,
): { step: ScreenStep; endsAt: number | null } | null {
  // Ended in the lobby: nothing was played, so there is no winner.
  if (endedAt !== null && endedAt <= startsAt) return null;

  const endsAt =
    endedAt === null ? schedule.endsAt : Math.min(schedule.endsAt, endedAt - startsAt);
  // The server reports an end only once it has happened, so a client clock that is a
  // little behind must not see the game still running.
  const elapsed = Math.max(now, endedAt ?? now) - startsAt;
  if (elapsed < 0) return null;

  if (elapsed >= endsAt) {
    const winnerEndsAt = endsAt + WINNER_MS;
    const askEndsAt = winnerEndsAt + KEEP_POINTS_MS;
    if (elapsed < winnerEndsAt) {
      return { step: { type: "winner" }, endsAt: startsAt + winnerEndsAt };
    }
    if (elapsed < askEndsAt) {
      return { step: { type: "keep-points" }, endsAt: startsAt + askEndsAt };
    }
    return { step: { type: "ad" }, endsAt: null };
  }

  const question = schedule.questions.find(
    (q) => elapsed >= q.closesAt && elapsed < q.pauseEndsAt,
  );
  if (!question) return null;

  // A promo scores nobody, so its pause is all answer shares, with no top 5. A pause saved
  // before the top 5 existed (8 s) is too short for it, so it is all answer too.
  const revealEndsAt =
    question.kind === "promo"
      ? question.pauseEndsAt
      : Math.min(question.closesAt + REVEAL_MS, question.pauseEndsAt);

  return elapsed < revealEndsAt
    ? {
        step: { type: "reveal", index: question.index },
        endsAt: startsAt + revealEndsAt,
      }
    : {
        step: { type: "top", index: question.index },
        endsAt: startsAt + question.pauseEndsAt,
      };
}

/** Whole percents of the answers per option, adding up to 100 (all 0 when nobody answered). */
export function answerShares(counts: number[]): number[] {
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total === 0) return counts.map(() => 0);

  const shares = counts.map((n) => Math.floor((n * 100) / total));
  const left = 100 - shares.reduce((sum, n) => sum + n, 0);

  // The points lost to rounding go to the largest remainders, the earlier option on a tie.
  counts
    .map((n, option) => ({ option, rest: (n * 100) % total }))
    .sort((a, b) => b.rest - a.rest || a.option - b.option)
    .slice(0, left)
    .forEach(({ option }) => {
      shares[option] += 1;
    });

  return shares;
}
