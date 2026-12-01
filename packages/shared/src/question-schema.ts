import { z } from "zod";

/** Скільки варіантів відповіді має питання (correct_option у PB: 0..3). */
export const QUESTION_OPTION_COUNT = 4;
/** Most questions one game can have (the API rejects more). */
export const MAX_GAME_QUESTIONS = 20;

const collapse = (s: string) => s.trim().replace(/\s+/g, " ");

/** Рядок із обрізаними пробілами; повідомлення бачить користувач у формі. */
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

/** Спільні поля питання: форма в майстрі/банку і тіло запиту до API. */
export const QuestionFields = z.object({
  text: text(3, 300, "The question needs at least 3 characters."),
  options: QuestionOptions,
  correctOption: CorrectOption,
});
