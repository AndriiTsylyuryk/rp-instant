import { useEffect, useRef } from "react";
import { screenStepAt, type Schedule, type ScreenStep } from "@rp/shared";
import type { ScreenState } from "../api/game";

function timelineOf(state: ScreenState, schedule: Schedule | null) {
  const { startsAt } = state.game;
  return schedule && startsAt !== null
    ? screenStepAt(schedule, startsAt, state.serverNow)
    : null;
}

/** The server time the big screen changes step at: `wakeAt` of useGameState. */
export function screenWake(
  state: ScreenState,
  schedule: Schedule | null,
): number | null {
  return timelineOf(state, schedule)?.endsAt ?? null;
}

const REFRESHED: ReadonlyArray<ScreenStep["type"]> = ["reveal", "top", "winner"];

/**
 * The step of the big screen (answer, top 5, winner, ...), null while a question or the
 * lobby is on. It moves on with the clock (see `screenWake`). The answer shares, the top 5
 * and the winner are refetched the moment their step starts: the last poll can be seconds
 * older than the scores they show.
 */
export function useScreenStep(
  state: ScreenState | null,
  schedule: Schedule | null,
  refresh: () => void,
): ScreenStep | null {
  const step = state ? (timelineOf(state, schedule)?.step ?? null) : null;
  const type = step?.type ?? null;
  const key = step && "index" in step ? `${step.type}:${step.index}` : type;

  const ready = state !== null;
  const seen = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!ready) return;
    const previous = seen.current;
    seen.current = key;
    // Not on the first look: a screen opened in the middle of a step has just polled.
    if (previous !== undefined && previous !== key && type && REFRESHED.includes(type)) {
      refresh();
    }
  }, [ready, key, type, refresh]);

  return step;
}
