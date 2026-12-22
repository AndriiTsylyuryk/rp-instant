import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClientResponseError } from "pocketbase";

const mocks = vi.hoisted(() => ({
  collection: vi.fn(),
  filter: vi.fn(),
  batchUpdate: vi.fn(),
}));

vi.mock("../src/repo/pb.js", () => {
  const pb = { collection: mocks.collection, filter: mocks.filter };
  return {
    pb,
    withPb: (fn: (client: typeof pb) => Promise<unknown>) => fn(pb),
    sendInBatches: async <T>(items: T[], add: (batch: unknown, item: T) => void) => {
      const batch = {
        collection: (name: string) => ({
          update: (id: string, data: unknown) => mocks.batchUpdate(name, id, data),
        }),
      };
      for (const item of items) add(batch, item);
    },
  };
});

import {
  createParticipant,
  getParticipantByToken,
  listPlayers,
  newSessionToken,
  revokeParticipantSession,
  saveScores,
} from "../src/repo/participants.js";

const create = vi.fn();
const getFirstListItem = vi.fn();
const getList = vi.fn();
const getFullList = vi.fn();
const update = vi.fn();

function makeRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "participant_1",
    game: "game_1",
    nickname: "neo",
    session_token: "token_1",
    score: 0,
    hidden: false,
    fan: "",
    created: "2026-01-01T12:00:00.000Z",
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.filter.mockReturnValue("FILTER");
  mocks.collection.mockReturnValue({
    create,
    getFirstListItem,
    getList,
    getFullList,
    update,
  });
});

describe("newSessionToken", () => {
  it("returns a 32-byte base64url token", () => {
    const token = newSessionToken();

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("returns a different token on each call", () => {
    expect(newSessionToken()).not.toBe(newSessionToken());
  });
});

describe("createParticipant", () => {
  it("creates a participant and returns the mapped result", async () => {
    create.mockResolvedValue(
      makeRow({ score: 15, fan: "fan_1", nickname: "neo" }),
    );

    const result = await createParticipant("game_1", "neo");

    expect(mocks.collection).toHaveBeenCalledWith("participants");
    expect(create).toHaveBeenCalledTimes(1);

    const payload = create.mock.calls[0][0];
    expect(payload).toMatchObject({
      game: "game_1",
      nickname: "neo",
      score: 0,
      hidden: false,
    });
    expect(payload.session_token).toMatch(/^[A-Za-z0-9_-]{43}$/);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sessionToken).toBe(payload.session_token);
    expect(result.participant).toEqual({
      id: "participant_1",
      gameId: "game_1",
      nickname: "neo",
      score: 15,
      hidden: false,
      fanId: "fan_1",
    });
  });

  it("falls back to zero score, hidden false and null fan for empty row values", async () => {
    create.mockResolvedValue(makeRow({ score: null, hidden: null, fan: "" }));

    const result = await createParticipant("game_1", "neo");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.participant.score).toBe(0);
    expect(result.participant.hidden).toBe(false);
    expect(result.participant.fanId).toBeNull();
  });

  it("returns nickname_taken on a 400 client error", async () => {
    create.mockRejectedValue(new ClientResponseError({ status: 400 }));

    await expect(createParticipant("game_1", "neo")).resolves.toEqual({
      ok: false,
      reason: "nickname_taken",
    });
  });

  it("rethrows non-400 errors", async () => {
    const error = new ClientResponseError({ status: 500 });
    create.mockRejectedValue(error);

    await expect(createParticipant("game_1", "neo")).rejects.toBe(error);
  });

  it("rethrows unexpected errors", async () => {
    const error = new Error("connection refused");
    create.mockRejectedValue(error);

    await expect(createParticipant("game_1", "neo")).rejects.toBe(error);
  });
});

describe("getParticipantByToken", () => {
  it("looks up a participant by session token and maps the row", async () => {
    getFirstListItem.mockResolvedValue(makeRow({ fan: "fan_1" }));

    const participant = await getParticipantByToken("token_1");

    expect(mocks.filter).toHaveBeenCalledWith("session_token = {:t}", {
      t: "token_1",
    });
    expect(getFirstListItem).toHaveBeenCalledWith("FILTER");
    expect(participant).toEqual({
      id: "participant_1",
      gameId: "game_1",
      nickname: "neo",
      score: 0,
      hidden: false,
      fanId: "fan_1",
    });
  });

  it("returns null when the participant is missing", async () => {
    getFirstListItem.mockRejectedValue(new ClientResponseError({ status: 404 }));

    await expect(getParticipantByToken("missing")).resolves.toBeNull();
  });

  it("rethrows non-404 errors", async () => {
    const error = new ClientResponseError({ status: 500 });
    getFirstListItem.mockRejectedValue(error);

    await expect(getParticipantByToken("token_1")).rejects.toBe(error);
  });
});

describe("listPlayers", () => {
  it("lists every player of the game in join order", async () => {
    getFullList.mockResolvedValue([
      makeRow({ id: "p1", nickname: "neo" }),
      makeRow({ id: "p2", nickname: "trinity", hidden: true }),
    ]);

    const players = await listPlayers("game_1");

    expect(mocks.filter).toHaveBeenCalledWith("game = {:gameId}", { gameId: "game_1" });
    expect(getFullList).toHaveBeenCalledWith({
      filter: "FILTER",
      sort: "created",
      fields: "id,nickname,hidden",
    });
    expect(players).toEqual([
      { id: "p1", nickname: "neo", hidden: false },
      { id: "p2", nickname: "trinity", hidden: true },
    ]);
  });
});

describe("saveScores", () => {
  it("updates each player's score in a batch", async () => {
    await saveScores([
      { id: "p1", score: 1800 },
      { id: "p2", score: 900 },
    ]);

    expect(mocks.batchUpdate.mock.calls).toEqual([
      ["participants", "p1", { score: 1800 }],
      ["participants", "p2", { score: 900 }],
    ]);
  });
});

describe("revokeParticipantSession", () => {
  it("replaces the participant session token", async () => {
    update.mockResolvedValue(makeRow({ session_token: "new_token" }));

    await revokeParticipantSession("participant_1");

    expect(mocks.collection).toHaveBeenCalledWith("participants");
    expect(update).toHaveBeenCalledWith("participant_1", {
      session_token: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
    });
  });
});
