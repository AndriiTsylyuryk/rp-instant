/** The visible countdown before the first question; it ends at `startsAt`. */
export const COUNTDOWN_MS = 3 * 60_000;
export const ANSWER_GRACE_MS = 250;
export const BASE_POINTS = 1000;
export const PROMO_POINTS = 0;
/** After a question closes the big screen shows the right answer with the shares... */
export const REVEAL_MS = 10_000;
/** ...and then the top 5. The phones stay on their answer screen for the whole pause. */
export const TOP_MS = 8000;
export const PAUSE_MS = REVEAL_MS + TOP_MS;
/** After the last pause the big screen shows the winner, then asks to sign up, then the ad until it is closed. */
export const WINNER_MS = 60_000;
export const KEEP_POINTS_MS = 30_000;
export const QUESTION_TIME_S = 10;
/** The big screen asks again this often during a pause: the answer counts keep growing for seconds after the close. */
export const PAUSE_POLL_MS = 2000;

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

/** The language a club works in: its AI question drafts are written in it and a new game is saved with it. */
export const LOCALES = ["et", "en"] as const;
export type Locale = (typeof LOCALES)[number];
