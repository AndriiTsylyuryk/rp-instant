import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

// A 1×1 PNG, and an SVG with a script that must never run from our origin.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script><rect width="10" height="10"/></svg>',
).toString("base64");

describeLive("promo questions against a live PocketBase and the production Caddyfile", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const caddy = process.env.CADDY_URL ?? "http://127.0.0.1:8092";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const created: Array<[string, string]> = [];
  let clubId = "";
  let gameId = "";

  const repo = () => import("../../src/repo/admin-games.js");
  const promo = (overrides: Record<string, unknown> = {}) => ({
    text: "Which car do you drive?",
    options: ["Brand A", "Brand B", "Brand C", "None of these"],
    sponsorName: "Acme",
    ...overrides,
  });
  const quiz = (n: number) => ({
    text: `Question ${n}?`,
    options: ["a", "b", "c", "d"],
    correctOption: 1,
  });

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    clubId = (await client.collection("clubs").create({ name: `Club ${run}`, slug: `club-${run}` })).id;
    created.push(["clubs", clubId]);
    const { createDraftGame } = await repo();
    const game = await createDraftGame({
      clubId,
      title: `Promo ${run}`,
      homeTeam: "Home",
      opponent: "Away",
      startsAt: Date.now() + 3_600_000,
      manual: false,
    });
    gameId = game.id;
    created.push(["games", gameId]);
  });

  afterAll(async () => {
    const { deleteGame } = await repo();
    await deleteGame(gameId).catch(() => {});
    for (const [collection, id] of created.reverse()) {
      await client.collection(collection).delete(id).catch(() => {});
    }
  });

  it("keeps the promos and the quiz questions apart, the promos first in the game", async () => {
    const { getGamePromos, getGameQuestionsAdmin, replaceGamePromos, replaceGameQuestions } =
      await repo();
    const { getQuestionsForGame } = await import("../../src/repo/questions.js");

    await replaceGameQuestions(gameId, [quiz(1)]);
    expect(await replaceGamePromos(gameId, [promo({ logo: { type: "image/png", data: PNG } })], [])).toBe("ok");
    // Saving the questions again must not touch the promo (they share the quiz).
    await replaceGameQuestions(gameId, [quiz(1), quiz(2)]);

    const [saved] = await getGamePromos(gameId);
    expect(saved).toMatchObject({ text: "Which car do you drive?", sponsorName: "Acme" });
    expect(saved.logoUrl).toMatch(new RegExp(`^/api/files/quiz_questions/${saved.id}/logo_\\w+\\.png$`));
    expect((await getGameQuestionsAdmin(gameId)).map((q) => q.text)).toEqual(["Question 1?", "Question 2?"]);

    const engine = await getQuestionsForGame(gameId);
    expect(engine.map((q) => [q.index, q.kind])).toEqual([
      [0, "promo"],
      [1, "quiz"],
      [2, "quiz"],
    ]);
    // A promo has no right answer, though PocketBase reads its blank number as 0.
    expect(engine[0].correctOption).toBeNull();
    expect(engine[0].sponsor).toEqual({ name: "Acme", logoUrl: saved.logoUrl });
  });

  it("serves a logo through Caddy, an SVG only as a sandboxed download", async () => {
    const { getGamePromos, replaceGamePromos } = await repo();
    const [saved] = await getGamePromos(gameId);

    const png = await fetch(`${caddy}${saved.logoUrl}`);
    expect(png.status).toBe(200);
    expect(png.headers.get("content-type")).toBe("image/png");

    const ids = [saved.id];
    expect(await replaceGamePromos(gameId, [{ ...promo(), id: saved.id, logo: { type: "image/svg+xml", data: SVG } }], ids)).toBe("ok");
    const [svg] = await getGamePromos(gameId);
    const res = await fetch(`${caddy}${svg.logoUrl}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/svg+xml");
    // Opened on its own, the script must not run on our origin; an <img> never runs it.
    expect(res.headers.get("content-disposition")).toMatch(/^attachment/);
    expect(res.headers.get("content-security-policy")).toContain("sandbox");
  });

  it("refuses a file that is not an image of the allowed types", async () => {
    const { getGamePromos, replaceGamePromos } = await repo();
    const [saved] = await getGamePromos(gameId);
    const text = Buffer.from("not an image at all").toString("base64");

    expect(
      await replaceGamePromos(gameId, [{ ...promo(), id: saved.id, logo: { type: "image/png", data: text } }], [saved.id]),
    ).toBe("bad_logo");
    // Nothing of the batch was saved.
    expect((await getGamePromos(gameId))[0].logoUrl).toBe(saved.logoUrl);
  });

  it("keeps a logo it is not sent, removes it on null, and deletes a promo left out", async () => {
    const { getGamePromos, replaceGamePromos } = await repo();
    const [saved] = await getGamePromos(gameId);

    await replaceGamePromos(gameId, [{ ...promo({ text: "Renamed?" }), id: saved.id }], [saved.id]);
    expect((await getGamePromos(gameId))[0]).toMatchObject({ text: "Renamed?", logoUrl: saved.logoUrl });

    await replaceGamePromos(gameId, [{ ...promo(), id: saved.id, logo: null }], [saved.id]);
    expect((await getGamePromos(gameId))[0].logoUrl).toBeNull();

    await replaceGamePromos(gameId, [], [saved.id]);
    expect(await getGamePromos(gameId)).toEqual([]);
  });

  it("counts the promo's answers per option for analytics, and leaves it out of the questions", async () => {
    const { getGamePromos, replaceGamePromos } = await repo();
    const { getQuestionsForGame } = await import("../../src/repo/questions.js");
    const { getGameQuestions, saveGameStats } = await import("../../src/repo/analytics.js");

    await replaceGamePromos(gameId, [promo()], []);
    const [promoRow, quizRow] = await getQuestionsForGame(gameId);
    expect(promoRow.kind).toBe("promo");

    // Three players: two pick B on the promo, one picks D; one gets the quiz question right.
    for (const [i, pick] of [1, 1, 3].entries()) {
      const participant = await client.collection("participants").create({
        game: gameId,
        nickname: `p${i}${run}`,
        session_token: `p${i}-${gameId}`,
        score: 0,
      });
      const answer = (question: string, option: number, isCorrect: boolean) =>
        client.collection("answers").create({
          game: gameId,
          participant: participant.id,
          quiz_question: question,
          option,
          answered_at: new Date().toISOString(),
          elapsed_ms: 1000,
          is_correct: isCorrect,
          points: 0,
        });
      await answer(promoRow.id, pick, false);
      await answer(quizRow.id, i === 0 ? 1 : 0, i === 0);
    }

    await saveGameStats(gameId, clubId);
    const stats = await getGameQuestions(gameId, clubId);
    expect(stats?.questions.map((q) => [q.position, q.text, q.answered, q.right])).toEqual([
      [1, "Question 1?", 3, 1],
      [2, "Question 2?", 0, 0],
    ]);
    expect(stats?.promos).toEqual([
      {
        text: "Which car do you drive?",
        sponsorName: "Acme",
        options: ["Brand A", "Brand B", "Brand C", "None of these"],
        counts: [0, 2, 0, 1],
      },
    ]);
    expect(await getGamePromos(gameId)).toHaveLength(1);
  });
});
