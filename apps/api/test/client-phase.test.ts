import { describe, expect, it } from "vitest";
import {
  PAUSE_MS,
  QUESTION_TIME_S,
  REVEAL_MS,
  ServerClock,
  buildSchedule,
  localPhaseAt,
} from "@rp/shared";

const schedule = buildSchedule([{ kind: "quiz" }, { kind: "quiz" }]);
const START = 1_000_000;
const QUESTION_MS = QUESTION_TIME_S * 1000;

describe("localPhaseAt", () => {
  it("is lobby before the start", () => {
    expect(localPhaseAt(START, schedule, START - 1)).toEqual({
      phase: { type: "lobby" },
      nextBoundaryAt: START,
    });
  });

  it("walks through all phases", () => {
    const at = (ms: number) => localPhaseAt(START, schedule, START + ms);

    expect(at(0)).toEqual({
      phase: { type: "question", index: 0 },
      nextBoundaryAt: START + QUESTION_MS,
    });
    expect(at(QUESTION_MS + 1_000)).toEqual({
      phase: { type: "pause", index: 0 },
      nextBoundaryAt: START + QUESTION_MS + PAUSE_MS,
    });
    expect(at(QUESTION_MS + PAUSE_MS).phase).toEqual({ type: "question", index: 1 });

    // The pause after the last question is the answer only: the winner follows.
    const end = 2 * QUESTION_MS + PAUSE_MS + REVEAL_MS;
    expect(at(end - 1).phase).toEqual({ type: "pause", index: 1 });
    expect(at(end)).toEqual({
      phase: { type: "final" },
      nextBoundaryAt: null,
    });
  });
});

describe("ServerClock", () => {
  it("derives the offset from the middle of the round trip", () => {
    const clock = new ServerClock(() => 2000);
    // request 1000..1200, server answered 5100 => server time ~ 1100 + 4000
    clock.addSample(5100, 1000, 1200);
    expect(clock.offset()).toBe(4000);
    expect(clock.now()).toBe(6000);
  });

  it("prefers the sample with the lowest round trip", () => {
    const clock = new ServerClock(() => 0);
    clock.addSample(5000, 1000, 1400); // rtt 400, offset 3800
    clock.addSample(5020, 1000, 1040); // rtt 40, offset 4000
    expect(clock.offset()).toBe(4000);
  });

  it("forgets samples older than the window", () => {
    const clock = new ServerClock(() => 0);
    clock.addSample(5020, 1000, 1040); // offset 4000
    clock.addSample(200_200, 200_000, 200_200); // offset 100, far outside the first window
    expect(clock.offset()).toBe(100);
  });
});
