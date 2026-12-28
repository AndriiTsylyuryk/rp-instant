import { z } from "zod";

export const QUESTION_OPTION_COUNT = 4;
export const MAX_GAME_QUESTIONS = 20;
/** Promo questions (no right answer, no points) open the game, before the quiz. */
export const MAX_PROMOS = 3;
/** A sponsor's logo: these types (the file extension PocketBase gets) and size. */
export const LOGO_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
} as const;
export const MAX_LOGO_BYTES = 512 * 1024;

/**
 * The message keys of the shared rules. The API answers `bad_request` without them;
 * the web app writes each in the person's language (`validation` in its dictionaries).
 */
export type RuleKey =
  | "nickname_length"
  | "title_short"
  | "home_team_required"
  | "opponent_required"
  | "club_name_required"
  | "password_short"
  | "password_long"
  | "answers_required"
  | "answers_distinct"
  | "question_short";

const collapse = (s: string) => s.trim().replace(/\s+/g, " ");

export const text = (min: number, max: number, message?: RuleKey) =>
  z
    .string()
    .transform(collapse)
    .pipe(z.string().min(min, message).max(max));

export const QuestionOptions = z
  .array(text(1, 100, "answers_required"))
  .length(QUESTION_OPTION_COUNT)
  .refine(
    (options) =>
      new Set(options.map((o) => o.toLowerCase())).size === options.length,
    { message: "answers_distinct" satisfies RuleKey },
  );

export const CorrectOption = z
  .number()
  .int()
  .min(0)
  .max(QUESTION_OPTION_COUNT - 1);

export const QuestionFields = z.object({
  text: text(3, 300, "question_short"),
  options: QuestionOptions,
  correctOption: CorrectOption,
});

/** A promo question: four answers, none of them right, and an optional sponsor. */
export const PromoFields = z.object({
  text: text(3, 300, "question_short"),
  options: QuestionOptions,
  sponsorName: text(0, 60),
});
