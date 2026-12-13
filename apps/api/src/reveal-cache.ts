import { countByOption } from "./repo/answers.js";

// Answers are still being written for seconds after a question closes (they queue on a busy
// server), so the counts are only final a while later: count again, not once for good.
const TTL_MS = 2000;

type Entry = { counts: number[]; loadedAt: number };

const cache = new Map<string, Entry>();
const inflight = new Map<string, Promise<number[]>>();

export function getCachedCounts(
  questionId: string,
  optionCount: number,
): Promise<number[]> {
  const hit = cache.get(questionId);
  if (hit && Date.now() - hit.loadedAt < TTL_MS) {
    return Promise.resolve(hit.counts);
  }

  const running = inflight.get(questionId);
  if (running) {
    return running;
  }

  const promise = countByOption(questionId, optionCount)
    .then((counts) => {
      cache.set(questionId, { counts, loadedAt: Date.now() });
      return counts;
    })
    .finally(() => {
      inflight.delete(questionId);
    });

  inflight.set(questionId, promise);
  return promise;
}

export function invalidateCounts(questionId: string): void {
  cache.delete(questionId);
}
