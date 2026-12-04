import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const DAY = 24 * 60 * 60 * 1000;

describeLive("fan stats against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const created: Array<[string, string]> = [];
  const now = Date.now();
  let club = "";
  let otherClub = "";
  const games: string[] = [];
  const fans: Record<"alice" | "bob" | "carol", string> = {
    alice: "",
    bob: "",
    carol: "",
  };

  async function make(collection: string, data: Record<string, unknown>) {
    const record = await client.collection(collection).create(data);
    created.push([collection, record.id]);
    return record.id;
  }

  async function makeGame(clubId: string, n: number, endedDaysAgo: number) {
    const endedAt = new Date(now - endedDaysAgo * DAY).toISOString();
    const id = await make("games", {
      club: clubId,
      title: `Game ${n}`,
      opponent: `Opponent ${n}`,
      join_code: `FS${n}${run.toUpperCase()}`,
      status: "ended",
      lobby_minutes: 5,
      starts_at: new Date(now - endedDaysAgo * DAY - 3600_000).toISOString(),
      ended_at: endedAt,
      joining_locked: true,
    });
    const quiz = await make("quizzes", { game: id, position: 1 });
    const question = await make("quiz_questions", {
      quiz,
      position: 1,
      text: `Question ${n}`,
      options: ["a", "b", "c", "d"],
      correct_option: 0,
    });
    return { id, question };
  }

  async function play(
    game: { id: string; question: string },
    name: string,
    fan: string,
    score: number,
    correct: boolean,
  ) {
    const participant = await make("participants", {
      game: game.id,
      nickname: `${name}${run}`,
      session_token: `${name}-${game.id}`,
      score,
      ...(fan ? { fan } : {}),
    });
    await make("answers", {
      game: game.id,
      participant,
      quiz_question: game.question,
      option: correct ? 0 : 1,
      answered_at: new Date().toISOString(),
      elapsed_ms: 1000,
      is_correct: correct,
      points: correct ? score : 0,
    });
  }

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    club = await make("clubs", { name: `Club ${run}`, slug: `club-${run}` });
    otherClub = await make("clubs", { name: `Other ${run}`, slug: `other-${run}` });
    for (const name of ["alice", "bob", "carol"] as const) {
      fans[name] = await make("fans", {
        email: `${name}-${run}@rp.local`,
        password: "live-test-password",
        passwordConfirm: "live-test-password",
        nickname: `${name}${run}`,
      });
    }

    const g1 = await makeGame(club, 1, 10);
    const g2 = await makeGame(club, 2, 3);
    const g3 = await makeGame(club, 3, 1);
    const foreign = await makeGame(otherClub, 4, 2);
    games.push(g1.id, g2.id, g3.id, foreign.id);

    await play(g1, "guest", "", 500, true);
    await play(g1, "alice", fans.alice, 300, true);
    await play(g1, "bob", fans.bob, 50, false);
    await play(g2, "alice", fans.alice, 200, true);
    await play(g3, "alice", fans.alice, 100, false);
    await play(g3, "carol", fans.carol, 80, true);
    await play(foreign, "bob", fans.bob, 10, false);

    const { updateFanStatsForGame } = await import("../../src/repo/fan-stats.js");
    for (const game of [g1, g2, g3, foreign]) {
      await updateFanStatsForGame(game.id, game.id === foreign.id ? otherClub : club);
    }
  });

  afterAll(async () => {
    const stats = await client.collection("fan_club_stats").getFullList({
      filter: `club = "${club}" || club = "${otherClub}"`,
    });
    for (const row of stats) {
      await client.collection("fan_club_stats").delete(row.id).catch(() => {});
    }
    for (const [collection, id] of created.reverse()) {
      await client.collection(collection).delete(id).catch(() => {});
    }
  });

  const query = { page: 1, perPage: 10, filter: "everyone", sort: "points", order: "desc" } as const;

  it("lists only this club's fans, best first, with totals", async () => {
    const { listClubFans } = await import("../../src/repo/fan-stats.js");

    const res = await listClubFans(club, query);

    expect(res.totalItems).toBe(3);
    expect(res.items.map((f) => [f.nickname, f.games, f.points, f.bestFinish])).toEqual([
      [`alice${run}`, 3, 600, 1],
      [`carol${run}`, 1, 80, 2],
      [`bob${run}`, 1, 50, 3],
    ]);
  });

  it("filters regulars, last-game players and nicknames, and sorts ascending", async () => {
    const { listClubFans } = await import("../../src/repo/fan-stats.js");
    const names = async (opts: Partial<typeof query> & { q?: string }) =>
      (await listClubFans(club, { ...query, ...opts })).items.map((f) => f.nickname);

    expect(await names({ filter: "regulars" })).toEqual([`alice${run}`]);
    expect(await names({ filter: "last" })).toEqual([`alice${run}`, `carol${run}`]);
    expect(await names({ q: "BOB" })).toEqual([`bob${run}`]);
    expect(await names({ order: "asc" })).toEqual([`bob${run}`, `carol${run}`, `alice${run}`]);
  });

  it("returns a fan's rank, right answers and games, newest first", async () => {
    const { getFanDetail } = await import("../../src/repo/fan-stats.js");

    const detail = await getFanDetail(fans.alice, club);

    expect(detail?.fan).toMatchObject({
      nickname: `alice${run}`,
      games: 3,
      points: 600,
      rank: 1,
      right: 2,
      questions: 3,
    });
    expect(detail?.games.map((g) => [g.opponent, g.right, g.points, g.finish])).toEqual([
      ["Opponent 3", 0, 100, 1],
      ["Opponent 2", 1, 200, 1],
      ["Opponent 1", 1, 300, 2],
    ]);
    expect((await getFanDetail(fans.carol, club))?.fan.rank).toBe(2);
  });

  it("does not show a fan of another club", async () => {
    const { getFanDetail } = await import("../../src/repo/fan-stats.js");

    expect(await getFanDetail(fans.alice, otherClub)).toBeNull();
  });

  it("recomputing twice gives the same totals", async () => {
    const { recomputeFanClubStats, listClubFans } = await import("../../src/repo/fan-stats.js");

    await recomputeFanClubStats(fans.alice, club);
    await recomputeFanClubStats(fans.alice, club);

    const res = await listClubFans(club, query);
    expect(res.items[0]).toMatchObject({ games: 3, points: 600 });
    expect(res.totalItems).toBe(3);
  });
});
