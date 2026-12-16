import { z } from "zod";
import { LOCALES, SPORTS } from "./constants.js";
import { text } from "./question-schema.js";

export const NICKNAME_MIN = 5;
export const NICKNAME_MAX = 20;

/** Nickname as the form shows it and the API checks it. */
export const Nickname = text(
  NICKNAME_MIN,
  NICKNAME_MAX,
  `Nickname must be ${NICKNAME_MIN}–${NICKNAME_MAX} characters.`,
);

/** Game details (wizard step 1) without the start time, which differs per side. */
export const GameDetails = z.object({
  title: text(3, 80, "The title needs at least 3 characters."),
  homeTeam: text(1, 60, "Enter the home team."),
  opponent: text(1, 60, "Enter the opponent."),
});

/** Club settings. The venue belongs to the club: a game has none of its own. */
export const ClubDetails = z.object({
  // A new game's home team starts as the club name, and a home team holds 60 characters.
  name: text(1, 60, "Enter the club name."),
  stadium: text(0, 80),
  sport: z.enum(SPORTS),
  locale: z.enum(LOCALES),
});

/** The password a manager picks: PocketBase wants 8 or more characters, and keeps at most 71. */
export const NewPassword = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(71, "Password must be at most 71 characters.");
