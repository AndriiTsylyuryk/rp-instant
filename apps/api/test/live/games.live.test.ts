import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

describeLive("getGameByCode against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const joinCode = `LIVE${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const startsAt = "2026-03-04T05:06:07.000Z";
  let createdId: string | undefined;

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    const record = await client.collection("games").create({
      title: "Live field names test",
      join_code: joinCode,
      status: "lobby",
      lobby_minutes: 5,
      starts_at: startsAt,
      joining_locked: false,
    });
    createdId = record.id;
  });

  afterAll(async () => {
    if (createdId) {
      await client.collection("games").delete(createdId);
    }
  });

  it("finds the record by the real join_code column and maps starts_at", async () => {
    const { getGameByCode } = await import("../../src/repo/games.js");

    const game = await getGameByCode(joinCode.toLowerCase());

    expect(game).not.toBeNull();
    expect(game?.id).toBe(createdId);
    expect(game?.code).toBe(joinCode);
    expect(game?.startsAt).toBe(Date.parse(startsAt));
  });
});

describeLive("the venue of a game is its club's, against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 7);
  const code = `VEN${run.toUpperCase()}`;
  let clubId = "";
  let gameId = "";
  let screenToken = "";

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    const club = await client
      .collection("clubs")
      .create({ name: `Venue ${run}`, slug: `venue-${run}`, stadium: "Live Arena" });
    clubId = club.id;
    const game = await client.collection("games").create({
      club: clubId,
      title: "Live venue test",
      join_code: code,
      status: "lobby",
      lobby_minutes: 5,
      starts_at: "2026-03-04T05:06:07.000Z",
      joining_locked: false,
    });
    gameId = game.id;
    screenToken = game.screen_token;
  });

  afterAll(async () => {
    if (gameId) await client.collection("games").delete(gameId);
    if (clubId) await client.collection("clubs").delete(clubId);
  });

  it("reads the club's venue with the game, however the game is looked up", async () => {
    const { getGameByCode, getGameById, getGameByScreenToken } = await import(
      "../../src/repo/games.js"
    );

    expect((await getGameByCode(code))?.stadium).toBe("Live Arena");
    expect((await getGameByScreenToken(screenToken))?.stadium).toBe("Live Arena");
    expect((await getGameById(gameId))?.stadium).toBe("Live Arena");
  });

  it("follows a change of the club's venue, with no copy kept in the game", async () => {
    const { getGameById } = await import("../../src/repo/games.js");

    await client.collection("clubs").update(clubId, { stadium: "New Arena" });

    expect((await getGameById(gameId))?.stadium).toBe("New Arena");
  });
});

describeLive("a game whose time is over, with nobody watching, against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 7);
  let clubId = "";
  let gameId = "";

  beforeAll(async () => {
    const { buildSchedule } = await import("@rp/shared");
    await client.collection("_superusers").authWithPassword(email, password);
    clubId = (
      await client.collection("clubs").create({ name: `Unwatched ${run}`, slug: `unwatched-${run}` })
    ).id;
    // It started two days ago and nobody has asked for its state since, so it is still "live".
    gameId = (
      await client.collection("games").create({
        club: clubId,
        title: "Live unwatched test",
        join_code: `UNW${run.toUpperCase()}`,
        status: "live",
        lobby_minutes: 3,
        starts_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        schedule: buildSchedule([{ kind: "quiz" }]),
        joining_locked: true,
      })
    ).id;
  });

  afterAll(async () => {
    if (gameId) await client.collection("games").delete(gameId);
    if (clubId) await client.collection("clubs").delete(clubId);
  });

  it("is finished by asking the engine for its state, even with no players", async () => {
    const { getGameById } = await import("../../src/repo/games.js");
    const { computeState } = await import("../../src/state.js");
    const { reconcileStatus } = await import("../../src/transitions.js");

    const game = await getGameById(gameId);
    reconcileStatus(game!, computeState(game!, Date.now()).phase);

    await expect.poll(async () => (await client.collection("games").getOne(gameId)).status).toBe("ended");
    const raw = await client.collection("games").getOne(gameId);
    expect(raw.final_top).toEqual([]);
    expect(raw.ended_at).toBeTruthy();
    // The stats are saved in the background: wait for them, so the clean-up does not race them.
    await expect
      .poll(async () => (await client.collection("game_stats").getFullList({ filter: `game = "${gameId}"` })).length)
      .toBe(1);
  });
});
