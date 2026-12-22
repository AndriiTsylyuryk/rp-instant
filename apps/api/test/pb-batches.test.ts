import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ send: vi.fn() }));

// A client whose batches record their requests and send through mocks.send.
vi.mock("pocketbase", () => {
  class ClientResponseError extends Error {
    status = 0;
  }
  class PocketBase {
    authStore = { isValid: true, clear: () => {} };
    autoCancellation() {}
    createBatch() {
      const requests: number[] = [];
      return {
        requests,
        collection: () => ({ create: (item: number) => requests.push(item) }),
        send: () => mocks.send([...requests]),
      };
    }
  }
  return { default: PocketBase, ClientResponseError };
});

type Pb = typeof import("../src/repo/pb.js");
let pb: Pb;

beforeEach(async () => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubEnv("PB_SUPERUSER_EMAIL", "test@rp.local");
  vi.stubEnv("PB_SUPERUSER_PASSWORD", "secret");
  pb = await import("../src/repo/pb.js");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const add = (
  batch: { collection: (name: string) => { create: (item: number) => void } },
  item: number,
) => batch.collection("answers").create(item);

describe("sendInBatches", () => {
  it("sends BATCH_SIZE requests to a batch", async () => {
    mocks.send.mockResolvedValue([]);
    const items = Array.from({ length: pb.BATCH_SIZE * 2 + 1 }, (_, i) => i);

    await pb.sendInBatches(items, add as never);

    expect(mocks.send.mock.calls.map(([requests]) => requests.length)).toEqual([
      pb.BATCH_SIZE,
      pb.BATCH_SIZE,
      1,
    ]);
  });

  it("retries only the batch that failed", async () => {
    vi.useFakeTimers();
    mocks.send
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValue([]);
    const items = Array.from({ length: pb.BATCH_SIZE + 1 }, (_, i) => i);

    const sending = pb.sendInBatches(items, add as never);
    await vi.runAllTimersAsync();
    await sending;

    const sent = mocks.send.mock.calls.map(([requests]) => requests);
    expect(sent).toHaveLength(3);
    expect(sent[1]).toEqual([pb.BATCH_SIZE]);
    expect(sent[2]).toEqual([pb.BATCH_SIZE]);
  });

  it("gives up after its attempts and lets the caller know", async () => {
    vi.useFakeTimers();
    mocks.send.mockRejectedValue(new Error("down"));

    const sending = pb.sendInBatches([1], add as never);
    const failed = expect(sending).rejects.toThrow("down");
    await vi.runAllTimersAsync();
    await failed;
    expect(mocks.send).toHaveBeenCalledTimes(3);
  });
});
