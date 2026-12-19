import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getFullList: vi.fn(),
  create: vi.fn(),
}));

vi.mock("../src/repo/pb.js", () => {
  const pb = {
    collection: () => ({ getFullList: mocks.getFullList }),
    filter: (raw: string, params: Record<string, unknown>) =>
      `${raw} ${JSON.stringify(params)}`,
  };
  return {
    pb,
    withPb: (fn: (client: typeof pb) => Promise<unknown>) => fn(pb),
    // Each item goes into a fake batch that records the create.
    sendInBatches: async <T>(
      items: T[],
      add: (batch: unknown, item: T) => void,
    ) => {
      const batch = {
        collection: (name: string) => ({
          create: (data: unknown) => mocks.create(name, data),
        }),
      };
      for (const item of items) add(batch, item);
    },
  };
});

import { saveAnswers, sumPointsByParticipant } from "../src/repo/answers.js";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("saveAnswers", () => {
  it("creates one answers row per answer, with its arrival time", async () => {
    await saveAnswers([
      {
        gameId: "game_1",
        participantId: "participant_1",
        questionId: "question_1",
        option: 2,
        answeredAt: Date.parse("2026-01-01T12:00:01.500Z"),
        elapsedMs: 1500,
        isCorrect: true,
        points: 925,
      },
    ]);

    expect(mocks.create).toHaveBeenCalledTimes(1);
    expect(mocks.create).toHaveBeenCalledWith("answers", {
      game: "game_1",
      participant: "participant_1",
      quiz_question: "question_1",
      option: 2,
      answered_at: "2026-01-01T12:00:01.500Z",
      elapsed_ms: 1500,
      is_correct: true,
      points: 925,
    });
  });

  it("sends nothing for a round nobody answered", async () => {
    await saveAnswers([]);

    expect(mocks.create).not.toHaveBeenCalled();
  });
});

describe("sumPointsByParticipant", () => {
  it("adds up each player's points from the game's scoring answers", async () => {
    mocks.getFullList.mockResolvedValue([
      { participant: "p1", points: 900 },
      { participant: "p2", points: 500 },
      { participant: "p1", points: 700 },
    ]);

    const sums = await sumPointsByParticipant("game_1");

    expect(sums).toEqual(new Map([["p1", 1600], ["p2", 500]]));
    expect(mocks.getFullList).toHaveBeenCalledWith({
      filter: expect.stringContaining('"gameId":"game_1"'),
      fields: "participant,points",
    });
  });
});
