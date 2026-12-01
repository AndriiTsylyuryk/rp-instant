import { ClientResponseError } from "pocketbase";
import type { BANK_ORIGINS, BANK_TOPICS } from "../admin/validation.js";
import type { Page } from "./admin-games.js";
import { pb, withPb } from "./pb.js";

type Topic = (typeof BANK_TOPICS)[number];
type Origin = (typeof BANK_ORIGINS)[number];

type BankRow = {
  id: string;
  club: string;
  topic: Topic | "";
  text: string;
  options: unknown;
  correct_option: number | null;
  origin: Origin | "";
  used_count: number | null;
  last_used_at: string | null;
  archived_at: string | null;
  created: string;
};

export type BankItem = {
  id: string;
  topic: Topic | null;
  text: string;
  options: string[];
  correctOption: number;
  origin: Origin;
  usedCount: number;
  lastUsedAt: number | null;
  createdAt: number;
};

function toBankItem(row: BankRow): BankItem {
  return {
    id: row.id,
    topic: row.topic || null,
    text: row.text,
    options: Array.isArray(row.options) ? row.options.map(String) : [],
    correctOption: row.correct_option ?? 0,
    origin: row.origin || "manual",
    usedCount: row.used_count ?? 0,
    lastUsedAt: row.last_used_at ? new Date(row.last_used_at).getTime() : null,
    createdAt: new Date(row.created).getTime(),
  };
}

/** A question of the own club that is not archived. null for a foreign or missing one. */
async function getOwnRow(id: string, clubId: string): Promise<BankRow | null> {
  try {
    const row = await withPb(() =>
      pb.collection("question_bank").getOne<BankRow>(id),
    );
    return row.club === clubId && !row.archived_at ? row : null;
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) return null;
    throw err;
  }
}

export async function listBank(
  clubId: string,
  opts: { page: number; perPage: number; topic?: Topic; q?: string },
): Promise<Page<BankItem>> {
  const parts = ['club = {:clubId}', 'archived_at = ""'];
  const params: Record<string, unknown> = { clubId };
  if (opts.topic) {
    parts.push("topic = {:topic}");
    params.topic = opts.topic;
  }
  if (opts.q) {
    parts.push("text ~ {:q}");
    params.q = opts.q;
  }

  const res = await withPb(() =>
    pb.collection("question_bank").getList<BankRow>(opts.page, opts.perPage, {
      filter: pb.filter(parts.join(" && "), params),
      sort: "-created",
    }),
  );

  return {
    items: res.items.map(toBankItem),
    page: res.page,
    totalPages: res.totalPages,
    totalItems: res.totalItems,
  };
}

/** Which of these bank ids belong to the club (one query, not one per id). */
export async function ownBankIds(
  clubId: string,
  ids: string[],
): Promise<Set<string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Set();

  const params: Record<string, unknown> = { clubId };
  const anyId = unique
    .map((id, i) => {
      params[`i${i}`] = id;
      return `id = {:i${i}}`;
    })
    .join(" || ");

  const rows = await withPb(() =>
    pb.collection("question_bank").getFullList<{ id: string }>({
      filter: pb.filter(`club = {:clubId} && (${anyId})`, params),
      fields: "id",
    }),
  );
  return new Set(rows.map((row) => row.id));
}

export async function createBankItem(
  clubId: string,
  input: {
    topic: Topic;
    text: string;
    options: string[];
    correctOption: number;
    origin: Origin;
  },
): Promise<BankItem> {
  const row = await withPb(() =>
    pb.collection("question_bank").create<BankRow>({
      club: clubId,
      topic: input.topic,
      text: input.text,
      options: input.options,
      correct_option: input.correctOption,
      origin: input.origin,
      used_count: 0,
    }),
  );
  return toBankItem(row);
}

export async function updateBankItem(
  id: string,
  clubId: string,
  patch: {
    topic?: Topic;
    text?: string;
    options?: string[];
    correctOption?: number;
  },
): Promise<BankItem | null> {
  if (!(await getOwnRow(id, clubId))) return null;

  const data: Record<string, unknown> = {};
  if (patch.topic !== undefined) data.topic = patch.topic;
  if (patch.text !== undefined) data.text = patch.text;
  if (patch.options !== undefined) data.options = patch.options;
  if (patch.correctOption !== undefined) {
    data.correct_option = patch.correctOption;
  }

  const row = await withPb(() =>
    pb.collection("question_bank").update<BankRow>(id, data),
  );
  return toBankItem(row);
}

export async function archiveBankItem(
  id: string,
  clubId: string,
): Promise<boolean> {
  if (!(await getOwnRow(id, clubId))) return false;
  await withPb(() =>
    pb
      .collection("question_bank")
      .update(id, { archived_at: new Date().toISOString() }),
  );
  return true;
}
