import { z } from "zod";
import {
  ClubDetails,
  GameDetails,
  LOGO_TYPES,
  MAX_GAME_QUESTIONS,
  MAX_LOGO_BYTES,
  MAX_PROMOS,
  PromoFields,
  QUESTION_OPTION_COUNT,
  QuestionFields,
  text,
} from "@rp/shared";

export { MAX_GAME_QUESTIONS, MAX_PROMOS, QUESTION_OPTION_COUNT };
export const MIN_GAME_QUESTIONS = 1;
/** Upper bound for a start time; also keeps `new Date(ms).toISOString()` from throwing. */
const MAX_START_AHEAD_MS = 5 * 365 * 24 * 60 * 60 * 1000;

export const BANK_TOPICS = ["club", "history", "players", "opponents"] as const;
export const BANK_ORIGINS = ["manual", "ai", "saved_from_game"] as const;

const collapse = (s: string) => s.trim().replace(/\s+/g, " ");

const PbId = z.string().regex(/^[a-z0-9]{15}$/);

export const QuestionInput = QuestionFields.extend({
  bankId: PbId.nullish(),
});
export type QuestionInput = z.infer<typeof QuestionInput>;

export const QuestionsBody = z.object({
  questions: z.array(QuestionInput).max(MAX_GAME_QUESTIONS),
});

/** Base64 of a logo of MAX_LOGO_BYTES; PocketBase checks the decoded size and type again. */
const MAX_LOGO_BASE64 = Math.ceil(MAX_LOGO_BYTES / 3) * 4;
/** Room for every promo with a new logo, which the default 1 MiB body limit has not. */
export const PROMOS_BODY_LIMIT = MAX_PROMOS * MAX_LOGO_BASE64 + 64 * 1024;

export const PromoInput = PromoFields.extend({
  id: PbId.optional(),
  // Left out: the saved logo stays; null: it is removed.
  logo: z
    .object({
      type: z.enum(Object.keys(LOGO_TYPES) as [keyof typeof LOGO_TYPES]),
      data: z.base64().max(MAX_LOGO_BASE64),
    })
    .nullish(),
});
export type PromoInput = z.infer<typeof PromoInput>;

export const PromosBody = z.object({
  promos: z
    .array(PromoInput)
    .max(MAX_PROMOS)
    .refine((promos) => {
      const ids = promos.flatMap((p) => (p.id ? [p.id] : []));
      return new Set(ids).size === ids.length;
    }),
});

const nonEmpty = (body: object) => Object.keys(body).length > 0;

export const GameFieldsBody = GameDetails.extend({
  startsAt: z
    .number()
    .int()
    .positive()
    .refine((ms) => ms < Date.now() + MAX_START_AHEAD_MS, "start_too_far"),
  // true: the manager starts the game by hand (start-now), and `startsAt` is only the planned day.
  manual: z.boolean(),
});
export const GameFieldsPatch = GameFieldsBody.partial()
  .refine(nonEmpty)
  // Changing how the game starts takes the date with it, or the game would keep an old one.
  .refine((patch) => patch.manual === undefined || patch.startsAt !== undefined);

/** People in the arena; the cap only stops a typo. */
export const AttendanceBody = z.object({
  attendance: z.number().int().min(1).max(5000),
});

export const BankItemBody = QuestionFields.extend({
  topic: z.enum(BANK_TOPICS),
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

export const IdParam = z.object({ id: PbId });

export const ClubPatch = ClubDetails.partial().refine(nonEmpty);

export const AiBody = z.object({
  count: z.number().int().min(1).max(10),
  avoid: z.array(text(1, 300)).max(30).default([]),
});

export const FAN_SORTS = [
  "points",
  "games",
  "best_finish",
  "first_played_at",
  "last_played_at",
] as const;
export type FanSort = (typeof FAN_SORTS)[number];

export const FansQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  filter: z.enum(["everyone", "regulars", "last"]).default("everyone"),
  q: z
    .string()
    .transform(collapse)
    .pipe(z.string().max(100))
    .optional(),
  sort: z.enum(FAN_SORTS).default("points"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const AnalyticsQuery = z
  .object({
    from: z.coerce.number().int().min(0).optional(),
    to: z.coerce.number().int().min(0).optional(),
  })
  .refine((q) => q.from === undefined || q.to === undefined || q.from <= q.to)
  .refine((q) => (q.to ?? 0) < Date.now() + MAX_START_AHEAD_MS);
