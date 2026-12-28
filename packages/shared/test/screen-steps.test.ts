import { describe, expect, it } from "vitest";
import {
  KEEP_POINTS_MS,
  QUESTION_TIME_S,
  REVEAL_MS,
  TOP_MS,
  WINNER_MS,
} from "../src/constants.js";
import { buildSchedule, getPhaseAt } from "../src/schedule.js";
import { answerShares, screenStepAt } from "../src/screen-steps.js";
import type { Schedule } from "../src/types.js";

const STARTS_AT = 1_000_000;
const QUESTION_MS = QUESTION_TIME_S * 1000;

const schedule = buildSchedule([{ kind: "quiz" }, { kind: "quiz" }, { kind: "quiz" }]);
const [first, , last] = schedule.questions;

/** The step at `elapsed` ms after the start, without its end time. */
const stepAt = (elapsed: number, s: Schedule = schedule) =>
  screenStepAt(s, STARTS_AT, STARTS_AT + elapsed)?.step ?? null;

describe("screenStepAt", () => {
  it("shows nothing before the start and while a question is open", () => {
    expect(stepAt(-1)).toBeNull();
    expect(stepAt(0)).toBeNull();
    expect(stepAt(first.closesAt - 1)).toBeNull();
    expect(stepAt(schedule.questions[1].opensAt)).toBeNull();
  });

  it("shows the answer for 10 s after a question closes, then the top 5", () => {
    expect(stepAt(first.closesAt)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(first.closesAt + REVEAL_MS - 1)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(first.closesAt + REVEAL_MS)).toEqual({ type: "top", index: 0 });
    expect(stepAt(first.pauseEndsAt - 1)).toEqual({ type: "top", index: 0 });
    expect(first.pauseEndsAt - (first.closesAt + REVEAL_MS)).toBe(TOP_MS);
  });

  it("gives the end of each step in server time", () => {
    expect(screenStepAt(schedule, STARTS_AT, STARTS_AT + first.closesAt)?.endsAt).toBe(
      STARTS_AT + first.closesAt + REVEAL_MS,
    );
    expect(
      screenStepAt(schedule, STARTS_AT, STARTS_AT + first.closesAt + REVEAL_MS)?.endsAt,
    ).toBe(STARTS_AT + first.pauseEndsAt);
  });

  it("goes from the last answer straight to the winner, without the top 5", () => {
    expect(stepAt(last.closesAt)).toEqual({ type: "reveal", index: 2 });
    expect(stepAt(last.pauseEndsAt - 1)).toEqual({ type: "reveal", index: 2 });
    expect(stepAt(last.pauseEndsAt)).toEqual({ type: "winner" });
  });

  it("shows the winner for a minute, then the sign-up call for 30 s, then the ad for good", () => {
    const over = schedule.endsAt;

    expect(stepAt(over)).toEqual({ type: "winner" });
    expect(stepAt(over + WINNER_MS - 1)).toEqual({ type: "winner" });
    expect(stepAt(over + WINNER_MS)).toEqual({ type: "keep-points" });
    expect(stepAt(over + WINNER_MS + KEEP_POINTS_MS - 1)).toEqual({ type: "keep-points" });
    expect(stepAt(over + WINNER_MS + KEEP_POINTS_MS)).toEqual({ type: "ad" });
    expect(stepAt(over + 24 * 3600_000)).toEqual({ type: "ad" });

    const ad = screenStepAt(schedule, STARTS_AT, STARTS_AT + over + 10 * 60_000);
    expect(ad?.endsAt).toBeNull();
  });

  it("joins the end of the game when the screen is opened late", () => {
    const over = schedule.endsAt;

    expect(stepAt(over + WINNER_MS + 5_000)).toEqual({ type: "keep-points" });
  });

  it("keeps the answer for a whole 8 s pause saved before the top 5 existed", () => {
    const old: Schedule = {
      version: 1,
      questionCount: 2,
      questions: [
        { index: 0, kind: "quiz", opensAt: 0, closesAt: QUESTION_MS, pauseEndsAt: QUESTION_MS + 8000 },
        { index: 1, kind: "quiz", opensAt: QUESTION_MS + 8000, closesAt: 2 * QUESTION_MS + 8000, pauseEndsAt: 2 * QUESTION_MS + 16_000 },
      ],
      endsAt: 2 * QUESTION_MS + 16_000,
    };

    expect(stepAt(QUESTION_MS, old)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(QUESTION_MS + 7_999, old)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(QUESTION_MS + 8_000, old)).toBeNull(); // question 2 is open
  });

  it("shows only the answer shares after a promo, which scores nobody", () => {
    const promo = buildSchedule([{ kind: "promo" }, { kind: "quiz" }]);
    const { closesAt, pauseEndsAt } = promo.questions[0];

    expect(stepAt(closesAt, promo)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(pauseEndsAt - 1, promo)).toEqual({ type: "reveal", index: 0 });
    expect(stepAt(pauseEndsAt, promo)).toBeNull(); // the quiz question is open
  });

  it("goes straight to the end for a game with no questions", () => {
    expect(stepAt(0, buildSchedule([]))).toEqual({ type: "winner" });
  });

  it("agrees with the phases: nothing in a lobby or question, a step in every pause and after the end", () => {
    for (let elapsed = -2000; elapsed < schedule.endsAt + 200_000; elapsed += 250) {
      const { phase } = getPhaseAt(schedule, elapsed);
      const step = stepAt(elapsed);

      if (phase.type === "pause") {
        expect(step, `pause at ${elapsed}`).toMatchObject({ index: phase.index });
        expect(["reveal", "top"]).toContain(step?.type);
      } else if (phase.type === "final") {
        expect(["winner", "keep-points", "ad"], `final at ${elapsed}`).toContain(step?.type);
      } else {
        expect(step, `${phase.type} at ${elapsed}`).toBeNull();
      }
    }
  });

  it("changes step exactly at the end time it announces, so a timer set to it is never early or late", () => {
    for (let elapsed = 0; elapsed < schedule.endsAt + 200_000; elapsed += 50) {
      const now = STARTS_AT + elapsed;
      const current = screenStepAt(schedule, STARTS_AT, now);
      if (current === null || current.endsAt === null) continue;

      expect(current.endsAt, `at ${elapsed}`).toBeGreaterThan(now);
      expect(screenStepAt(schedule, STARTS_AT, current.endsAt - 1)?.step).toEqual(current.step);
      expect(screenStepAt(schedule, STARTS_AT, current.endsAt)?.step ?? null).not.toEqual(
        current.step,
      );
    }
  });
});

describe("screenStepAt after an early end", () => {
  // The manager ends the game 33 s in: question 2 is open (it opens at 28 s).
  const endedAt = STARTS_AT + 33_000;
  const at = (elapsed: number, ended: number | null = endedAt) =>
    screenStepAt(schedule, STARTS_AT, STARTS_AT + elapsed, ended);

  it("crowns the winner from the moment the game was ended, then runs the usual timeline", () => {
    expect(at(33_000)?.step).toEqual({ type: "winner" });
    expect(at(33_000 + WINNER_MS - 1)?.step).toEqual({ type: "winner" });
    expect(at(33_000 + WINNER_MS)?.step).toEqual({ type: "keep-points" });
    expect(at(33_000 + WINNER_MS + KEEP_POINTS_MS)?.step).toEqual({ type: "ad" });
    expect(at(33_000)?.endsAt).toBe(endedAt + WINNER_MS);
  });

  it("shows the winner, not the old schedule's answer or top 5, once it is ended", () => {
    // Ended 25 s in (the top 5 of question 1); the screen only hears of it at 38 s,
    // when the schedule alone would show the answer of question 2.
    const early = STARTS_AT + 25_000;

    expect(at(38_000, early)?.step).toEqual({ type: "winner" });
    expect(at(38_000, null)?.step).toEqual({ type: "reveal", index: 1 });
  });

  it("does not see the game still running on a clock that is a little behind", () => {
    expect(at(33_000 - 80)?.step).toEqual({ type: "winner" });
  });

  it("keeps the end of the schedule when the end was recorded after it", () => {
    // endGame runs on the first request after the schedule ends, so ended_at trails it.
    const late = STARTS_AT + schedule.endsAt + 400;

    expect(at(schedule.endsAt, late)?.step).toEqual({ type: "winner" });
    expect(at(schedule.endsAt, late)?.endsAt).toBe(STARTS_AT + schedule.endsAt + WINNER_MS);
    // A screen opened an hour after the end whose first request recorded it: straight to the ad.
    const opened = STARTS_AT + schedule.endsAt + 3600_000;
    expect(screenStepAt(schedule, STARTS_AT, opened, opened)?.step).toEqual({ type: "ad" });
  });

  it("shows no winner for a game ended before it started", () => {
    expect(at(0, STARTS_AT - 5_000)).toBeNull();
    expect(at(60_000, STARTS_AT - 5_000)).toBeNull();
    expect(at(60_000, STARTS_AT)).toBeNull();
  });

  it("changes step exactly at the end time it announces", () => {
    for (let elapsed = 0; elapsed < 33_000 + 200_000; elapsed += 50) {
      const now = STARTS_AT + elapsed;
      const current = screenStepAt(schedule, STARTS_AT, now, endedAt);
      if (current === null || current.endsAt === null) continue;

      expect(current.endsAt, `at ${elapsed}`).toBeGreaterThan(now);
      expect(screenStepAt(schedule, STARTS_AT, current.endsAt - 1, endedAt)?.step).toEqual(
        current.step,
      );
      expect(screenStepAt(schedule, STARTS_AT, current.endsAt, endedAt)?.step).not.toEqual(
        current.step,
      );
    }
  });
});

describe("answerShares", () => {
  it("is all zeros when nobody answered", () => {
    expect(answerShares([0, 0, 0, 0])).toEqual([0, 0, 0, 0]);
  });

  it("gives 100 to the only option picked", () => {
    expect(answerShares([5, 0, 0, 0])).toEqual([100, 0, 0, 0]);
  });

  it("rounds to whole percents that add up to 100", () => {
    expect(answerShares([1, 2])).toEqual([33, 67]);
    expect(answerShares([1, 1, 1, 0])).toEqual([34, 33, 33, 0]); // a tie goes to the earlier option
    expect(answerShares([50, 30, 15, 5])).toEqual([50, 30, 15, 5]);
  });

  it("always adds up to 100, stays within a point of the exact share and never credits an option nobody picked", () => {
    for (let a = 0; a <= 6; a++)
      for (let b = 0; b <= 6; b++)
        for (let c = 0; c <= 6; c++)
          for (let d = 0; d <= 6; d++) {
            const counts = [a, b, c, d];
            const total = a + b + c + d;
            if (total === 0) continue;

            const shares = answerShares(counts);

            expect(shares.reduce((sum, n) => sum + n, 0), `${counts}`).toBe(100);
            counts.forEach((n, i) => {
              expect(Math.abs(shares[i] - (n * 100) / total), `${counts}`).toBeLessThan(1);
              if (n === 0) expect(shares[i]).toBe(0);
            });
          }
  });
});
