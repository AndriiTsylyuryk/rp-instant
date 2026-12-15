import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const DAY = 24 * 60 * 60 * 1000;

describeLive("analytics against a live PocketBase", () => {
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

  async function make(collection: string, data: Record<string, unknown>) {
    const record = await client.collection(collection).create(data);
    created.push([collection, record.id]);
    return record.id;
  }

  async function makeGame(clubId: string, n: number, daysAgo: number, results: boolean[]) {
    const id = await make("games", {
      club: clubId,
      title: `Game ${n}`,
      opponent: `Opponent ${n}`,
      join_code: `AN${n}${run.toUpperCase()}`,
      status: "ended",
      lobby_minutes: 5,
      starts_at: new Date(now - daysAgo * DAY).toISOString(),
      ended_at: new Date(now - daysAgo * DAY + 3600_000).toISOString(),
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
    for (const [i, correct] of results.entries()) {
      const participant = await make("participants", {
        game: id,
        nickname: `p${i}g${n}${run}`,
        session_token: `p${i}-${id}`,
        score: 0,
      });
      await make("answers", {
        game: id,
        participant,
        quiz_question: question,
        option: correct ? 0 : 1,
        answered_at: new Date().toISOString(),
        elapsed_ms: 1000,
        is_correct: correct,
        points: 0,
      });
    }
    games.push(id);
    return id;
  }

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    club = await make("clubs", { name: `Club ${run}`, slug: `club-${run}` });
    otherClub = await make("clubs", { name: `Other ${run}`, slug: `other-${run}` });

    const old = await makeGame(club, 1, 40, [true, false]);
    const recent = await makeGame(club, 2, 2, [true]);
    const foreign = await makeGame(otherClub, 3, 2, [false]);

    const { saveGameStats } = await import("../../src/repo/analytics.js");
    await saveGameStats(old, club);
    await saveGameStats(recent, club);
    await saveGameStats(foreign, otherClub);
    await saveGameStats(recent, club);
  });

  afterAll(async () => {
    for (const [collection, id] of created.reverse()) {
      await client.collection(collection).delete(id).catch(() => {});
    }
  });

  it("returns the club's games oldest first with their totals", async () => {
    const { getAnalytics } = await import("../../src/repo/analytics.js");
    const res = await getAnalytics(club, {});
    expect(res.truncated).toBe(false);
    expect(res.games.map((g) => [g.gameId, g.played, g.rightTotal, g.questionCount])).toEqual([
      [games[0], 2, 1, 1],
      [games[1], 1, 1, 1],
    ]);
    expect(res.games[0].opponent).toBe("Opponent 1");
    expect(res.games[0].attendance).toBeNull(); // nobody typed the arena's head count in
  });

  it("limits the games to the date range", async () => {
    const { getAnalytics } = await import("../../src/repo/analytics.js");
    const res = await getAnalytics(club, { from: now - 7 * DAY, to: now });
    expect(res.games.map((g) => g.gameId)).toEqual([games[1]]);
  });

  it("returns per-question counts, and null for a foreign club", async () => {
    const { getGameQuestions } = await import("../../src/repo/analytics.js");
    const res = await getGameQuestions(games[0], club);
    expect(res?.questions).toEqual([
      { position: 1, text: "Question 1", answered: 2, right: 1 },
    ]);
    expect(await getGameQuestions(games[0], otherClub)).toBeNull();
  });
});
