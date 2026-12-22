import PocketBase, { type BatchService, ClientResponseError } from "pocketbase";
import { retry } from "../retry.js";

export const PB_URL = process.env.PB_URL || "http://127.0.0.1:8090";
const email = process.env.PB_SUPERUSER_EMAIL;
const password = process.env.PB_SUPERUSER_PASSWORD;

if (!email || !password) {
  throw new Error("Missing PB_SUPERUSER_EMAIL or PB_SUPERUSER_PASSWORD");
}

export const pb = new PocketBase(PB_URL);
pb.autoCancellation(false);

let authing: Promise<unknown> | null = null;

export function authenticate(): Promise<unknown> {
  if (!authing) {
    authing = pb
      .collection("_superusers")
      .authWithPassword(email!, password!)
      .finally(() => {
        authing = null;
      });
  }
  return authing;
}

export async function withPb<T>(
  fn: (pb: PocketBase) => Promise<T>,
): Promise<T> {
  if (!pb.authStore.isValid) {
    await authenticate();
  }

  try {
    return await fn(pb);
  } catch (err) {
    if (!isAuthError(err)) {
      throw err;
    }

    pb.authStore.clear();
    await authenticate();
    return fn(pb);
  }
}

function isAuthError(err: unknown): boolean {
  return (
    err instanceof ClientResponseError &&
    (err.status === 401 || err.status === 403)
  );
}

/** Requests per PocketBase batch: the limit is raised by migration 1796400000_raise_batch_limits.js. */
export const BATCH_SIZE = 500;

const BATCH_ATTEMPTS = 3;
const BATCH_RETRY_MS = 1000;

/**
 * One request per item, BATCH_SIZE to a batch. Each batch is one transaction and is retried
 * on its own, so a retry never sends again what an earlier batch already wrote.
 */
export async function sendInBatches<T>(
  items: T[],
  add: (batch: BatchService, item: T) => void,
): Promise<void> {
  for (let start = 0; start < items.length; start += BATCH_SIZE) {
    const chunk = items.slice(start, start + BATCH_SIZE);
    await retry(
      () =>
        withPb((client) => {
          const batch = client.createBatch();
          for (const item of chunk) add(batch, item);
          return batch.send();
        }),
      BATCH_ATTEMPTS,
      BATCH_RETRY_MS,
    );
  }
}
