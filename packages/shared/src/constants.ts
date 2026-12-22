/**
 * "Start now" opens the first question this long after the press, while the phones and the big
 * screen count the last seconds down. From this long before its start a game is starting: it is no
 * longer edited, deleted or started by hand (`isStarting`).
 */
export const START_DELAY_MS = 10_000;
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
