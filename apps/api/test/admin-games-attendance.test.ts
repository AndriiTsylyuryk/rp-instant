import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ update: vi.fn(), getOne: vi.fn() }));

vi.mock("../src/repo/pb.js", () => {
  const pb = { collection: () => ({ update: mocks.update, getOne: mocks.getOne }) };
  return { pb, withPb: (fn: (client: typeof pb) => Promise<unknown>) => fn(pb) };
});

import { getClubGame, setAttendance } from "../src/repo/admin-games.js";

beforeEach(() => vi.clearAllMocks());

describe("setAttendance", () => {
  it("saves the number", async () => {
    mocks.update.mockResolvedValue({ attendance: 687 });

    await setAttendance("game_1", 687);

    expect(mocks.update).toHaveBeenCalledWith("game_1", { attendance: 687 });
  });

  it("fails instead of pretending to save while the migration is missing", async () => {
    // PocketBase leaves out a field it does not know, and drops it from the write.
    mocks.update.mockResolvedValue({ id: "game_1" });

    await expect(setAttendance("game_1", 687)).rejects.toThrow(/attendance is missing/);
  });
});

describe("a game's attendance", () => {
  const read = async (attendance: number | undefined) => {
    mocks.getOne.mockResolvedValue({ id: "game_1", club: "club_1", attendance });
    return (await getClubGame("game_1", "club_1"))?.attendance;
  };

  it("is the number the manager typed in", async () => {
    expect(await read(687)).toBe(687);
  });

  it("is null until then: PocketBase answers 0 for an empty number", async () => {
    expect(await read(0)).toBeNull();
    expect(await read(undefined)).toBeNull();
  });
});
