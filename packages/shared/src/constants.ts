/** The visible countdown before the first question; it ends at `startsAt`. */
export const COUNTDOWN_MS = 3 * 60_000;
export const ANSWER_GRACE_MS = 250;
export const BASE_POINTS = 1000;
export const PROMO_POINTS = 0;
export const PAUSE_MS = 8000;
export const QUESTION_TIME_S = 10;

export const PREFETCH_MS = 4000;

export const BOUNDARY_JITTER_MS = 4000;
export const PREFETCH_JITTER_MS = 3500;
export const LOBBY_JITTER_MS = 2000;

export const LOBBY_FAR_MS = 30_000;
export const LOBBY_NEAR_MS = 10_000;
export const LOBBY_LAST_MS = 5_000;

export const COUNTS_RETRY_MS = 400;
export const HEARTBEAT_MS = 10_000;
export const MIN_DELAY_MS = 250;

export const SPORTS = [
  "football",
  "basketball",
  "volleyball",
  "handball",
  "floorball",
  "ice_hockey",
] as const;
export type Sport = (typeof SPORTS)[number];
