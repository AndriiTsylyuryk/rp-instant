import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  getCollection: vi.fn(),
}));

vi.mock("../src/repo/pb.js", () => {
  const pb = {
    collection: () => ({ create: mocks.create, update: mocks.update }),
    collections: { getOne: mocks.getCollection },
    filter: vi.fn(),
  };
  return {
    pb,
    withPb: (fn: (client: typeof pb) => Promise<unknown>) => fn(pb),
  };
});

const input = {
  clubId: "club_1",
  locale: "en" as const,
  title: "Derby",
  homeTeam: "Flora",
  opponent: "Levadia",
  startsAt: Date.parse("2030-01-02T12:00:00.000Z"),
  manual: true,
};

const row = {
  id: "game_1",
  club: "club_1",
  title: "Derby",
  status: "draft",
  starts_at: "2030-01-02 12:00:00.000Z",
  manual_start: true,
};

const withColumn = { fields: [{ name: "title" }, { name: "manual_start" }] };
const withoutColumn = { fields: [{ name: "title" }] };

// The check is remembered once it passes, so every test gets a fresh module.
async function load() {
  return import("../src/repo/admin-games.js");
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  mocks.create.mockResolvedValue(row);
  mocks.update.mockResolvedValue(row);
});

describe("games.manual_start must exist before a game is saved with the flag", () => {
  it("refuses to create a game while the migration is missing, instead of dropping the flag", async () => {
    mocks.getCollection.mockResolvedValue(withoutColumn);
    const { createDraftGame } = await load();

    await expect(createDraftGame(input)).rejects.toThrow(/manual_start is missing/);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("refuses to switch how a game starts while the migration is missing", async () => {
    mocks.getCollection.mockResolvedValue(withoutColumn);
    const { updateGameFields } = await load();

    await expect(
      updateGameFields("game_1", { startsAt: input.startsAt, manual: true }),
    ).rejects.toThrow(/manual_start is missing/);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("saves the flag once the column exists, and checks only once", async () => {
    mocks.getCollection.mockResolvedValue(withColumn);
    const { createDraftGame } = await load();

    await createDraftGame(input);
    await createDraftGame(input);

    expect(mocks.create).toHaveBeenCalledTimes(2);
    expect(mocks.create.mock.calls[0][0]).toMatchObject({
      starts_at: "2030-01-02T12:00:00.000Z",
      manual_start: true,
    });
    expect(mocks.getCollection).toHaveBeenCalledTimes(1);
  });

  it("checks again after a failure, so a restarted PocketBase is picked up", async () => {
    mocks.getCollection.mockResolvedValueOnce(withoutColumn).mockResolvedValue(withColumn);
    const { createDraftGame } = await load();

    await expect(createDraftGame(input)).rejects.toThrow();
    await expect(createDraftGame(input)).resolves.toMatchObject({ startsAt: null });
  });

  it("does not check when an edit leaves how the game starts alone", async () => {
    const { updateGameFields } = await load();

    await updateGameFields("game_1", { title: "New title" });

    expect(mocks.getCollection).not.toHaveBeenCalled();
    expect(mocks.update).toHaveBeenCalledWith("game_1", { title: "New title" });
  });
});
