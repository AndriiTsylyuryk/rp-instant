import { screenStepAt, type Schedule, type ScreenStep } from "@rp/shared";
import type { ScreenState } from "../api/game";

function timelineOf(state: ScreenState, schedule: Schedule | null) {
  const { startsAt } = state.game;
  return schedule && startsAt !== null
    ? screenStepAt(schedule, startsAt, state.serverNow, state.endedAt)
    : null;
}

/** The step of the big screen (answer, top 5, winner, ...), null while a question or the lobby is on. */
export function screenStepOf(
  state: ScreenState,
  schedule: Schedule | null,
): ScreenStep | null {
  return timelineOf(state, schedule)?.step ?? null;
}

/** The server time the big screen changes step at: `wakeAt` of useGameState. */
export function screenWake(
  state: ScreenState,
  schedule: Schedule | null,
): number | null {
  return timelineOf(state, schedule)?.endsAt ?? null;
}
