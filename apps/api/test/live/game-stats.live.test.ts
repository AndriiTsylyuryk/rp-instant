import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";
import type { AdminGame } from "../../src/repo/admin-games.js";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

describeLive("getGameStats against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const created: Array<[string, string]> = [];
  let gameId = "";

  async function make(collection: string, data: Record<string, unknown>) {
    const record = await client.collection(collection).create(data);
    created.push([collection, record.id]);
    return record.id;
  }

  async function addPlayer(
    name: string,
    opts: { withFan?: boolean; hidden?: boolean; score?: number } = {},
  ) {
    const fan = opts.withFan
      ? await make("fans", {
          email: `${name}-${run}@rp.local`,
          password: "live-test-password",
          passwordConfirm: "live-test-password",
          nickname: `${name}${run}`,
        })
      : "";
    return make("participants", {
      game: gameId,
      nickname: `${name}${run}`,
      session_token: `${name}-${run}`,
      score: opts.score ?? 0,
      hidden: opts.hidden ?? false,
      ...(fan ? { fan } : {}),
    });
  }

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    gameId = await make("games", {
      title: "Live stats test",
      join_code: `ST${run.toUpperCase()}`,
      status: "ended",
      lobby_minutes: 5,
      starts_at: new Date().toISOString(),
      joining_locked: true,
    });
    const question = await make("quiz_questions", {
      position: 1,
      text: "Live question",
      options: ["a", "b", "c", "d"],
      correct_option: 0,
    });

    const member = await addPlayer("member", { withFan: true, score: 100 });
    const guest = await addPlayer("guest");
    await addPlayer("hidden", { withFan: true, hidden: true });

    for (const [participant, isCorrect] of [
      [member, true],
      [guest, false],
    ] as const) {
      await make("answers", {
        game: gameId,
        participant,
        quiz_question: question,
        option: isCorrect ? 0 : 1,
        answered_at: new Date().toISOString(),
        elapsed_ms: 1000,
        is_correct: isCorrect,
        points: isCorrect ? 100 : 0,
      });
    }
  });

  afterAll(async () => {
    for (const [collection, id] of created.reverse()) {
      await client.collection(collection).delete(id).catch(() => {});
    }
  });

  // PocketBase sets `created` itself, so the fan is "created now" and the game
  // window moves around that moment instead.
  async function signupsFor(startsAt: number, endedAt: number) {
    const { getGameStats } = await import("../../src/repo/game-stats.js");
    const stats = await getGameStats({ id: gameId, startsAt, endedAt } as AdminGame);
    return stats.newSignups;
  }

  it("counts players and correct answers, skipping hidden players", async () => {
    const { getGameStats } = await import("../../src/repo/game-stats.js");
    const now = Date.now();

    const stats = await getGameStats({
      id: gameId,
      startsAt: now + 10 * MIN,
      endedAt: now + 2 * HOUR,
    } as AdminGame);

    expect(stats).toEqual({
      played: 2,
      newSignups: 1,
      correctAnswers: 1,
      winnerCorrect: 1,
    });
  });

  it("counts an account created in the lobby, 10 minutes before the start", async () => {
    const now = Date.now();
    expect(await signupsFor(now + 10 * MIN, now + 2 * HOUR)).toBe(1);
  });

  it("skips an account created 2 hours before the start", async () => {
    const now = Date.now();
    expect(await signupsFor(now + 2 * HOUR, now + 4 * HOUR)).toBe(0);
  });

  it("counts an account created 23 hours after the end", async () => {
    const now = Date.now();
    expect(await signupsFor(now - 26 * HOUR, now - 23 * HOUR)).toBe(1);
  });

  it("skips an account created 25 hours after the end", async () => {
    const now = Date.now();
    expect(await signupsFor(now - 28 * HOUR, now - 25 * HOUR)).toBe(0);
  });
});
