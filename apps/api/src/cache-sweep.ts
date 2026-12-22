import { sweepGameCache } from "./game-cache.js";
import { dueGames, forgetGame } from "./game-registry.js";
import { dropLiveGame } from "./live-games.js";
import { dropGameSessions } from "./session-cache.js";

const SWEEP_EVERY_MS = 60_000;

/** Forgets the games whose results window is over: their state and their players' sessions. */
export function sweepCaches(now: number = Date.now()): string[] {
  sweepGameCache(now);

  const due = dueGames(now);
  for (const gameId of due) {
    forgetGame(gameId);
    dropLiveGame(gameId);
    dropGameSessions(gameId);
  }
  return due;
}

export function startCacheSweep(): void {
  setInterval(() => {
    sweepCaches();
  }, SWEEP_EVERY_MS).unref();
}
