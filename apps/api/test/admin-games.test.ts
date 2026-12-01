import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  collection: vi.fn(),
  filter: vi.fn(),
  createBatch: vi.fn(),
  quizList: vi.fn(),
  questionList: vi.fn(),
  ops: [] as Array<[string, ...unknown[]]>,
  send: vi.fn(),
}));

vi.mock("../src/repo/pb.js", () => {
  const pb = {
    collection: mocks.collection,
    filter: mocks.filter,
    createBatch: mocks.createBatch,
  };
  return { pb, withPb: (fn: (client: typeof pb) => unknown) => fn(pb) };
});

import { markBankUsed, replaceGameQuestions } from "../src/repo/admin-games.js";

const question = (n: number, bankId: string | null = null) => ({
  text: `Question ${n}?`,
  options: ["A", "B", "C", "D"],
  correctOption: 1,
  bankId,
});

beforeEach(() => {
  vi.resetAllMocks();
  mocks.ops.length = 0;
  mocks.filter.mockReturnValue("FILTER");
  mocks.quizList.mockResolvedValue({ items: [{ id: "quiz1" }] });
  mocks.collection.mockImplementation((name: string) =>
    name === "quizzes"
      ? { getList: mocks.quizList }
      : { getFullList: mocks.questionList },
  );
  mocks.send.mockResolvedValue([]);
  mocks.createBatch.mockImplementation(() => ({
    collection: (name: string) => ({
      create: (data: unknown) => mocks.ops.push(["create", name, data]),
      update: (id: string, data: unknown) =>
        mocks.ops.push(["update", name, id, data]),
      delete: (id: string) => mocks.ops.push(["delete", name, id]),
    }),
    send: mocks.send,
  }));
});

describe("replaceGameQuestions", () => {
  it("updates rows in place, creates new ones and deletes extras in one batch", async () => {
    mocks.questionList.mockResolvedValue([{ id: "r0" }, { id: "r1" }, { id: "r2" }]);

    await replaceGameQuestions("game1", [question(0), question(1, "bank1")]);

    expect(mocks.ops.map(([op, , id]) => [op, id])).toEqual([
      ["update", "r0"],
      ["update", "r1"],
      ["delete", "r2"],
    ]);
    // positions start at 1: PocketBase rejects 0 in a required number field
    expect(mocks.ops[0][3]).toMatchObject({ position: 1 });
    expect(mocks.ops[1][3]).toMatchObject({ position: 2, source: "bank1", quiz: "quiz1" });
    expect(mocks.send).toHaveBeenCalledTimes(1);
  });

  it("creates rows when there are more questions than before", async () => {
    mocks.questionList.mockResolvedValue([{ id: "r0" }]);

    await replaceGameQuestions("game1", [question(0), question(1)]);

    expect(mocks.ops.map(([op]) => op)).toEqual(["update", "create"]);
  });

  it("sends nothing when there is nothing to save or delete", async () => {
    mocks.questionList.mockResolvedValue([]);

    await replaceGameQuestions("game1", []);

    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("fails as a whole when the batch fails", async () => {
    mocks.questionList.mockResolvedValue([]);
    mocks.send.mockRejectedValue(new Error("batch failed"));

    await expect(replaceGameQuestions("game1", [question(0)])).rejects.toThrow("batch failed");
  });
});

describe("markBankUsed", () => {
  it("bumps all counters in one batch", async () => {
    await markBankUsed(["b1", "b2"]);

    expect(mocks.ops.map(([op, name, id]) => [op, name, id])).toEqual([
      ["update", "question_bank", "b1"],
      ["update", "question_bank", "b2"],
    ]);
    expect(mocks.send).toHaveBeenCalledTimes(1);
  });

  it("does not fail the caller when the batch fails", async () => {
    mocks.send.mockRejectedValue(new Error("down"));

    await expect(markBankUsed(["b1"])).resolves.toBeUndefined();
  });

  it("skips the request for an empty list", async () => {
    await markBankUsed([]);

    expect(mocks.send).not.toHaveBeenCalled();
  });
});
