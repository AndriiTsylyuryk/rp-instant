import { z } from "zod";

export const QUESTION_OPTION_COUNT = 4;
export const MAX_GAME_QUESTIONS = 20;

const collapse = (s: string) => s.trim().replace(/\s+/g, " ");

export const text = (min: number, max: number, message?: string) =>
  z
    .string()
    .transform(collapse)
    .pipe(z.string().min(min, message).max(max));

export const QuestionOptions = z
  .array(text(1, 100, "Fill in all four answers."))
  .length(QUESTION_OPTION_COUNT)
  .refine(
    (options) =>
      new Set(options.map((o) => o.toLowerCase())).size === options.length,
    { message: "Answers must be different." },
  );

export const CorrectOption = z
  .number()
  .int()
  .min(0)
  .max(QUESTION_OPTION_COUNT - 1);

export const QuestionFields = z.object({
  text: text(3, 300, "The question needs at least 3 characters."),
  options: QuestionOptions,
  correctOption: CorrectOption,
});
