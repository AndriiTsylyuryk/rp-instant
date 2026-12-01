import { z } from "zod";

/** Скільки варіантів відповіді має питання (correct_option у PB: 0..3). */
export const QUESTION_OPTION_COUNT = 4;
export const MIN_GAME_QUESTIONS = 1;
export const MAX_GAME_QUESTIONS = 20;
/** Upper bound for a start time; also keeps `new Date(ms).toISOString()` from throwing. */
const MAX_START_AHEAD_MS = 5 * 365 * 24 * 60 * 60 * 1000;

export const BANK_TOPICS = ["club", "history", "players", "opponents"] as const;
export const BANK_ORIGINS = ["manual", "ai", "saved_from_game"] as const;

const collapse = (s: string) => s.trim().replace(/\s+/g, " ");

const text = (min: number, max: number) =>
  z.string().transform(collapse).pipe(z.string().min(min).max(max));

const Options = z
  .array(text(1, 100))
  .length(QUESTION_OPTION_COUNT)
  .refine(
    (options) =>
      new Set(options.map((o) => o.toLowerCase())).size === options.length,
    { message: "duplicate_options" },
  );

const CorrectOption = z
  .number()
  .int()
  .min(0)
  .max(QUESTION_OPTION_COUNT - 1);

const PbId = z.string().regex(/^[a-z0-9]{15}$/);


export const QuestionInput = z.object({
  text: text(3, 300),
  options: Options,
  correctOption: CorrectOption,
  bankId: PbId.nullish(),
});
export type QuestionInput = z.infer<typeof QuestionInput>;

export const QuestionsBody = z.object({
  questions: z.array(QuestionInput).max(MAX_GAME_QUESTIONS),
});

const nonEmpty = (body: object) => Object.keys(body).length > 0;

export const GameFieldsBody = z.object({
  title: text(3, 80),
  homeTeam: text(1, 60),
  opponent: text(1, 60),
  stadium: text(0, 80).optional(),
  startsAt: z
    .number()
    .int()
    .positive()
    .refine((ms) => ms < Date.now() + MAX_START_AHEAD_MS, "start_too_far"),
});
export const GameFieldsPatch = GameFieldsBody.partial().refine(nonEmpty);

export const BankItemBody = z.object({
  topic: z.enum(BANK_TOPICS),
  text: text(3, 300),
  options: Options,
  correctOption: CorrectOption,
  origin: z.enum(BANK_ORIGINS).default("manual"),
});
export const BankItemPatch = BankItemBody.omit({ origin: true })
  .partial()
  .refine(nonEmpty);

export const BankQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  topic: z.enum(BANK_TOPICS).optional(),
  q: z
    .string()
    .transform(collapse)
    .pipe(z.string().max(100))
    .optional(),
});

export const PageQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const IdParam = z.object({ id: PbId });

export const ClubPatch = z.object({ stadium: text(0, 80) });
