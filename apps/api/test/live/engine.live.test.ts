import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

describeLive("a game whose time is over, with nobody watching, against a live PocketBase", () => {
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
    // It started two days ago and the API was down at its end, so it is still "live".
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
    const { dropLiveGame } = await import("../../src/live-games.js");
    dropLiveGame(gameId);
    if (gameId) await client.collection("games").delete(gameId);
    if (clubId) await client.collection("clubs").delete(clubId);
  });

  it("is finished by the engine as soon as it loads, even with no players", async () => {
    const { getLiveGame } = await import("../../src/live-games.js");

    await getLiveGame(gameId);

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

describeLive("a round's answers and the final scores, written in batches to a live PocketBase", () => {
  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 7);
  // 300 players and 2 questions: 600 answers, more than one batch.
  const PLAYERS = 300;
  let gameId = "";
  const questionIds: string[] = [];
  let playerIds: string[] = [];

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    gameId = (
      await client.collection("games").create({
        title: "Live batch test",
        join_code: `BAT${run.toUpperCase()}`,
        status: "live",
        lobby_minutes: 3,
        starts_at: new Date().toISOString(),
        joining_locked: false,
      })
    ).id;
    for (const position of [1, 2]) {
      questionIds.push(
        (
          await client.collection("quiz_questions").create({
            position,
            text: `Batch question ${position}`,
            options: ["a", "b"],
            correct_option: 0,
          })
        ).id,
      );
    }
    // One batch of 300 creates: over the old limit of 50, so it also checks the migration.
    const batch = client.createBatch();
    for (let i = 0; i < PLAYERS; i += 1) {
      batch.collection("participants").create({
        game: gameId,
        nickname: `p${i}-${run}`,
        session_token: `batch-${run}-${i}`,
        score: 0,
        hidden: false,
      });
    }
    playerIds = (await batch.send()).map((result) => (result.body as { id: string }).id);
  });

  afterAll(async () => {
    const answers = await client
      .collection("answers")
      .getFullList({ filter: `game = "${gameId}"`, fields: "id" });
    for (const { id } of answers) await client.collection("answers").delete(id).catch(() => {});
    for (const id of playerIds) await client.collection("participants").delete(id).catch(() => {});
    for (const id of questionIds) await client.collection("quiz_questions").delete(id).catch(() => {});
    if (gameId) await client.collection("games").delete(gameId).catch(() => {});
  });

  it("saves every answer, sums them back per player, and writes the scores", async () => {
    const { saveAnswers, sumPointsByParticipant } = await import("../../src/repo/answers.js");
    const { listPlayers, saveScores } = await import("../../src/repo/participants.js");

    for (const [round, questionId] of questionIds.entries()) {
      await saveAnswers(
        playerIds.map((participantId, i) => ({
          gameId,
          participantId,
          questionId,
          option: i % 2,
          answeredAt: Date.now(),
          elapsedMs: 1000 + round,
          isCorrect: i % 2 === 0,
          points: i % 2 === 0 ? 900 : 0,
        })),
      );
    }

    const saved = await client.collection("answers").getList(1, 1, { filter: `game = "${gameId}"` });
    expect(saved.totalItems).toBe(PLAYERS * 2);

    const sums = await sumPointsByParticipant(gameId);
    expect(sums.get(playerIds[0])).toBe(1800);
    expect(sums.has(playerIds[1])).toBe(false);

    const players = await listPlayers(gameId);
    expect(players.map((player) => player.id)).toEqual(playerIds);

    await saveScores([...sums].map(([id, score]) => ({ id, score })));
    expect((await client.collection("participants").getOne(playerIds[0])).score).toBe(1800);
    expect((await client.collection("participants").getOne(playerIds[1])).score).toBe(0);
  });
});
