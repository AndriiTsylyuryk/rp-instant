import { describe, expect, it } from "vitest";
import {
  PAUSE_MS,
  QUESTION_TIME_S,
  REVEAL_MS,
  START_DELAY_MS,
  TOP_MS,
} from "../src/constants.js";
import { buildSchedule, getPhaseAt, isStarting, quizNumber } from "../src/schedule.js";

const QUESTION_MS = QUESTION_TIME_S * 1000;

describe("buildSchedule", () => {
  it("returns an empty schedule when there are no questions", () => {
    expect(buildSchedule([])).toEqual({
      version: 1,
      questionCount: 0,
      questions: [],
      endsAt: 0,
    });
  });

  it("pauses for the answer and the top 5, and only for the answer after the last question", () => {
    expect(PAUSE_MS).toBe(REVEAL_MS + TOP_MS);

    const schedule = buildSchedule([{ kind: "quiz" }, { kind: "quiz" }]);
    const [first, last] = schedule.questions;

    expect(first.pauseEndsAt - first.closesAt).toBe(PAUSE_MS);
    expect(last.pauseEndsAt - last.closesAt).toBe(REVEAL_MS);
  });

  it("schedules a single question with the expected boundaries", () => {
    const schedule = buildSchedule([{ kind: "quiz" }]);

    expect(schedule.version).toBe(1);
    expect(schedule.questionCount).toBe(1);
    expect(schedule.questions).toEqual([
      {
        index: 0,
        kind: "quiz",
        opensAt: 0, // the first question opens at the start, no gap
        closesAt: QUESTION_MS,
        pauseEndsAt: QUESTION_MS + REVEAL_MS, // the last one: the winner follows the answer
      },
    ]);
    expect(schedule.endsAt).toBe(QUESTION_MS + REVEAL_MS);
  });

  it("chains questions back to back after each pause", () => {
    const schedule = buildSchedule([
      { kind: "quiz" },
      { kind: "quiz" },
      { kind: "quiz" },
    ]);

    expect(schedule.questions.map((q) => q.index)).toEqual([0, 1, 2]);

    const step = QUESTION_MS + PAUSE_MS;
    for (const [i, question] of schedule.questions.entries()) {
      const opensAt = i * step;
      const pause = i === 2 ? REVEAL_MS : PAUSE_MS;
      expect(question.opensAt).toBe(opensAt);
      expect(question.closesAt).toBe(opensAt + QUESTION_MS);
      expect(question.pauseEndsAt).toBe(opensAt + QUESTION_MS + pause);
    }

    expect(schedule.questions[1].opensAt).toBe(
      schedule.questions[0].pauseEndsAt,
    );
    expect(schedule.endsAt).toBe(
      schedule.questions[schedule.questions.length - 1].pauseEndsAt,
    );
  });

  it("gives a promo only the answer pause and counts only the quiz questions", () => {
    const schedule = buildSchedule([{ kind: "promo" }, { kind: "promo" }, { kind: "quiz" }]);
    const [promo, , quiz] = schedule.questions;

    expect(schedule.questions.map((q) => q.kind)).toEqual(["promo", "promo", "quiz"]);
    expect(schedule.questionCount).toBe(1);
    expect(promo.pauseEndsAt - promo.closesAt).toBe(REVEAL_MS);
    expect(quiz.opensAt).toBe(2 * (QUESTION_MS + REVEAL_MS));
  });
});

describe("quizNumber", () => {
  it("numbers the quiz questions after the promos from 1", () => {
    const schedule = buildSchedule([{ kind: "promo" }, { kind: "quiz" }, { kind: "quiz" }]);

    expect(quizNumber(schedule, 1)).toBe(1);
    expect(quizNumber(schedule, 2)).toBe(2);
    expect(quizNumber(null, 2)).toBe(3);
  });
});

describe("getPhaseAt", () => {
  const schedule = buildSchedule([{ kind: "quiz" }, { kind: "quiz" }]);
  const first = schedule.questions[0];
  const second = schedule.questions[1];

  it("is in lobby before the schedule starts", () => {
    expect(getPhaseAt(schedule, -1)).toEqual({
      phase: { type: "lobby" },
      nextBoundaryAt: 0,
    });
  });

  it("opens the first question right at the start", () => {
    expect(getPhaseAt(schedule, 0)).toEqual({
      phase: { type: "question", index: 0 },
      nextBoundaryAt: first.closesAt,
    });
  });

  it("keeps the lobby until a later first question opens (older saved schedules)", () => {
    const old = {
      ...schedule,
      questions: schedule.questions.map((q) => ({
        ...q,
        opensAt: q.opensAt + 5000,
        closesAt: q.closesAt + 5000,
        pauseEndsAt: q.pauseEndsAt + 5000,
      })),
      endsAt: schedule.endsAt + 5000,
    };
    expect(getPhaseAt(old, 4999)).toEqual({
      phase: { type: "lobby" },
      nextBoundaryAt: 5000,
    });
  });

  it("is in question from opensAt until closesAt", () => {
    expect(getPhaseAt(schedule, first.opensAt)).toEqual({
      phase: { type: "question", index: 0 },
      nextBoundaryAt: first.closesAt,
    });
    expect(getPhaseAt(schedule, first.closesAt - 1)).toEqual({
      phase: { type: "question", index: 0 },
      nextBoundaryAt: first.closesAt,
    });
  });

  it("is in pause from closesAt until pauseEndsAt", () => {
    expect(getPhaseAt(schedule, first.closesAt)).toEqual({
      phase: { type: "pause", index: 0 },
      nextBoundaryAt: first.pauseEndsAt,
    });
    expect(getPhaseAt(schedule, first.pauseEndsAt - 1)).toEqual({
      phase: { type: "pause", index: 0 },
      nextBoundaryAt: first.pauseEndsAt,
    });
  });

  it("moves to the next question at its pause boundary", () => {
    expect(getPhaseAt(schedule, second.opensAt)).toEqual({
      phase: { type: "question", index: 1 },
      nextBoundaryAt: second.closesAt,
    });
    expect(getPhaseAt(schedule, second.pauseEndsAt - 1)).toEqual({
      phase: { type: "pause", index: 1 },
      nextBoundaryAt: second.pauseEndsAt,
    });
  });

  it("is in final at or after the schedule end", () => {
    expect(getPhaseAt(schedule, schedule.endsAt)).toEqual({
      phase: { type: "final" },
      nextBoundaryAt: null,
    });
    expect(getPhaseAt(schedule, schedule.endsAt + 1000)).toEqual({
      phase: { type: "final" },
      nextBoundaryAt: null,
    });
  });

  it("is in final for an empty schedule once elapsed is non-negative", () => {
    const empty = buildSchedule([]);

    expect(getPhaseAt(empty, 0)).toEqual({
      phase: { type: "final" },
      nextBoundaryAt: null,
    });
    expect(getPhaseAt(empty, 10_000)).toEqual({
      phase: { type: "final" },
      nextBoundaryAt: null,
    });
  });

  it("is in lobby for negative elapsed even with an empty schedule", () => {
    expect(getPhaseAt(buildSchedule([]), -1)).toEqual({
      phase: { type: "lobby" },
      nextBoundaryAt: 0,
    });
  });
});

describe("isStarting", () => {
  const startsAt = 1_000_000;

  it("is false for a game waiting for a manual start", () => {
    expect(isStarting(null, startsAt)).toBe(false);
  });

  it("begins exactly START_DELAY_MS before the start and stays on after it", () => {
    expect(START_DELAY_MS).toBe(10_000);
    expect(isStarting(startsAt, startsAt - START_DELAY_MS - 1)).toBe(false);
    expect(isStarting(startsAt, startsAt - START_DELAY_MS)).toBe(true);
    expect(isStarting(startsAt, startsAt + 1)).toBe(true);
  });
});
