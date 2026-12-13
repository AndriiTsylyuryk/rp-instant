import { describe, expect, it } from "vitest";
import {
  COUNTS_RETRY_MS,
  LOBBY_FAR_MS,
  LOBBY_LAST_MS,
  PAUSE_MS,
  PAUSE_POLL_MS,
  PREFETCH_MS,
  QUESTION_TIME_S,
} from "../src/constants.js";
import {
  nextPollDelay,
  screenPollDelay,
  type ScheduleView,
} from "../src/client-schedule.js";

const STARTS_AT = 1_000_000;
const CLOSE_AT = STARTS_AT + QUESTION_TIME_S * 1000;
const PAUSE_ENDS_AT = CLOSE_AT + PAUSE_MS;
const randomZero = () => 0;

function state(overrides: Partial<ScheduleView> = {}): ScheduleView {
  return {
    phase: { type: "question", index: 0 },
    nextBoundaryAt: CLOSE_AT,
    reveal: null,
    nextQuestion: { index: 0 },
    ...overrides,
  };
}

describe("nextPollDelay", () => {
  it("fetches the first question just before the start", () => {
    expect(
      nextPollDelay(
        state({ phase: { type: "lobby" }, nextBoundaryAt: STARTS_AT, nextQuestion: null }),
        STARTS_AT - 8_000,
        randomZero,
      ),
    ).toBe(8_000 - PREFETCH_MS);
  });

  it("polls at question close during a question", () => {
    expect(
      nextPollDelay(
        state({
          phase: { type: "question", index: 0 },
          nextBoundaryAt: CLOSE_AT,
        }),
        STARTS_AT + 6_000,
        randomZero,
      ),
    ).toBe(4_000);
  });

  it("polls at pause end instead of skipping the next question", () => {
    expect(
      nextPollDelay(
        state({
          phase: { type: "pause", index: 0 },
          nextBoundaryAt: PAUSE_ENDS_AT,
          reveal: { counts: [1, 0, 0, 0] },
        }),
        STARTS_AT + 15_583,
        randomZero,
      ),
    ).toBe(PAUSE_ENDS_AT - (STARTS_AT + 15_583));
  });

  it("retries quickly while reveal counts are pending", () => {
    expect(
      nextPollDelay(
        state({
          phase: { type: "pause", index: 0 },
          nextBoundaryAt: PAUSE_ENDS_AT,
          reveal: { counts: null },
        }),
        STARTS_AT + 15_583,
        randomZero,
      ),
    ).toBe(COUNTS_RETRY_MS);
  });

  it("polls at the last lobby cadence away from the start", () => {
    expect(
      nextPollDelay(
        state({
          phase: { type: "lobby" },
          nextBoundaryAt: STARTS_AT,
          nextQuestion: null,
        }),
        STARTS_AT - 30_000,
        randomZero,
      ),
    ).toBe(LOBBY_LAST_MS);
  });

  it("polls slowly while the lobby waits for a manual start", () => {
    expect(
      nextPollDelay(
        state({ phase: { type: "lobby" }, nextBoundaryAt: null }),
        STARTS_AT,
        randomZero,
      ),
    ).toBe(LOBBY_FAR_MS);
  });

  it("polls at the start when the first question is already prefetched", () => {
    expect(
      nextPollDelay(
        state({
          phase: { type: "lobby" },
          nextBoundaryAt: STARTS_AT,
          nextQuestion: { index: 0 },
        }),
        STARTS_AT - 1_000,
        randomZero,
      ),
    ).toBe(1_000);
  });

  it("stops polling after the final phase", () => {
    expect(
      nextPollDelay(
        state({ phase: { type: "final" }, nextBoundaryAt: null }),
        STARTS_AT + 60_000,
        randomZero,
      ),
    ).toBeNull();
  });
});

describe("screenPollDelay", () => {
  const pause = (overrides: Partial<ScheduleView> = {}) =>
    state({
      phase: { type: "pause", index: 0 },
      nextBoundaryAt: PAUSE_ENDS_AT,
      reveal: { counts: [20, 50, 20, 10] },
      ...overrides,
    });
  const threeSecondsIn = CLOSE_AT + 3_000;

  it("asks again every 2 s while a pause lasts, so the answer counts settle on the screen", () => {
    // nextPollDelay alone waits for the end of the pause.
    expect(nextPollDelay(pause(), threeSecondsIn, randomZero)).toBe(
      PAUSE_ENDS_AT - threeSecondsIn,
    );
    expect(screenPollDelay(pause(), threeSecondsIn, randomZero)).toBe(PAUSE_POLL_MS);
  });

  it("still retries fast while the counts are pending", () => {
    expect(
      screenPollDelay(pause({ reveal: { counts: null } }), threeSecondsIn, randomZero),
    ).toBe(COUNTS_RETRY_MS);
  });

  it("polls at the end of the pause when that is sooner than 2 s", () => {
    expect(screenPollDelay(pause(), PAUSE_ENDS_AT - 1_000, randomZero)).toBe(1_000);
  });

  it("leaves the other phases to nextPollDelay", () => {
    const question = state();
    const at = STARTS_AT + 6_000;
    expect(screenPollDelay(question, at, randomZero)).toBe(
      nextPollDelay(question, at, randomZero),
    );
    expect(
      screenPollDelay(state({ phase: { type: "final" }, nextBoundaryAt: null }), at, randomZero),
    ).toBeNull();
  });
});
