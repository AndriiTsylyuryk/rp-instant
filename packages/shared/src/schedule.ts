import {
  PAUSE_MS,
  QUESTION_TIME_S,
  REVEAL_MS,
  START_DELAY_MS,
} from "./constants.js";
import { Phase, Schedule } from "./types.js";

export function buildSchedule(
  questions: Array<{ kind: "quiz" | "promo" }>,
): Schedule {
  const items: Schedule["questions"] = [];
  let time = 0;

  for (const [index, question] of questions.entries()) {
    const opensAt = time;
    const closesAt = opensAt + QUESTION_TIME_S * 1000;
    // The winner follows the last answer, and its screen already has the top 5. A promo
    // scores nobody, so its pause shows only how the answers split.
    const last = index === questions.length - 1;
    const short = last || question.kind === "promo";
    const pauseEndsAt = closesAt + (short ? REVEAL_MS : PAUSE_MS);

    items.push({
      index,
      kind: question.kind,
      opensAt,
      closesAt,
      pauseEndsAt,
    });
    time = pauseEndsAt;
  }

  return {
    version: 1,
    // The quiz questions: promos are not numbered.
    questionCount: items.filter((q) => q.kind === "quiz").length,
    questions: items,
    endsAt: time,
  };
}

/** The number a quiz question is shown with (1-based): the promos before it do not count. */
export function quizNumber(schedule: Schedule | null, index: number): number {
  if (!schedule) return index + 1;
  return schedule.questions.filter((q) => q.kind === "quiz" && q.index <= index).length;
}

/** The game starts within START_DELAY_MS, or has started; false while it waits for a manual start. */
export function isStarting(startsAt: number | null, now: number): boolean {
  return startsAt !== null && now >= startsAt - START_DELAY_MS;
}

export function getPhaseAt(
  schedule: Schedule,
  elapsedMs: number,
): { phase: Phase; nextBoundaryAt: number | null } {
  const { questions, endsAt } = schedule;

  if (elapsedMs < 0) {
    return { phase: { type: "lobby" }, nextBoundaryAt: 0 };
  }

  if (questions.length === 0 || elapsedMs >= endsAt) {
    return { phase: { type: "final" }, nextBoundaryAt: null };
  }

  for (const question of questions) {

    if (elapsedMs < question.opensAt) {
      return { phase: { type: "lobby" }, nextBoundaryAt: question.opensAt };
    }
    if (elapsedMs < question.closesAt) {
      return {
        phase: { type: "question", index: question.index },
        nextBoundaryAt: question.closesAt,
      };
    }
    if (elapsedMs < question.pauseEndsAt) {
      return {
        phase: { type: "pause", index: question.index },
        nextBoundaryAt: question.pauseEndsAt,
      };
    }
  }
  return { phase: { type: "final" }, nextBoundaryAt: null };
}
