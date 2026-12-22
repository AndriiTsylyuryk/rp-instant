import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const MIN = 60_000;
const ORIGIN = process.env.WEB_ORIGIN?.split(",")[0]?.trim() || "http://localhost:5173";

/** The real admin and play routes against a live PocketBase: edit and delete rules. */
describeLive("deleting and editing games over HTTP against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const gameIds: string[] = [];
  const clubIds: string[] = [];
  let sessionRowId = "";
  let token = "";
  let clubId = "";
  let app: FastifyInstance;

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    clubId = (
      await client.collection("clubs").create({ name: `Club ${run}`, slug: `club-${run}` })
    ).id;
    clubIds.push(clubId);

    const { createAuthSession } = await import("../../src/auth/session-store.js");
    const { token: t, session } = await createAuthSession({
      userId: `mgr${run}`.padEnd(15, "0"), // auth_sessions.user_id is exactly 15 chars
      role: "manager",
      profile: { name: "Coach", nickname: null, email: null, clubId },
    });
    token = t;
    sessionRowId = session.rowId;

    const { registerErrorHandler } = await import("../../src/errors.js");
    const { adminRoutes } = await import("../../src/routes/admin.js");
    const { playRoutes } = await import("../../src/routes/play.js");
    app = Fastify();
    registerErrorHandler(app);
    await app.register(cookie);
    app.decorateRequest("auth", null);
    await app.register(playRoutes, { prefix: "/api" });
    await app.register(adminRoutes, { prefix: "/api" });
    await app.ready();
  });

  afterAll(async () => {
    await app?.close();
    for (const id of gameIds) {
      await client.collection("games").delete(id).catch(() => {});
    }
    if (sessionRowId) {
      await client.collection("auth_sessions").delete(sessionRowId).catch(() => {});
    }
    for (const id of clubIds) {
      await client.collection("clubs").delete(id).catch(() => {});
    }
  });

  const asManager = (method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, payload?: unknown) =>
    app.inject({
      method,
      url: `/api${path}`,
      payload: payload as Record<string, unknown> | undefined,
      headers: { cookie: `rp_auth=${token}`, origin: ORIGIN },
    });

  const question = (i: number) => ({
    text: `Live question ${i} ${run}`,
    options: ["Home", "Away", "Draw", "None"],
    correctOption: 0,
  });

  /**
   * Creates a game through the API; `publish` also saves 2 questions and opens the lobby.
   * A null `startsAt` is a game the manager starts by hand (planned for today).
   */
  async function newGame(startsAt: number | null, publish = true) {
    const created = await asManager("POST", "/admin/games", {
      title: `Delete test ${run}`,
      homeTeam: "Home",
      opponent: "Away",
      startsAt: startsAt ?? Date.now(),
      manual: startsAt === null,
    });
    expect(created.statusCode).toBe(200);
    const id = created.json().game.id as string;
    gameIds.push(id);
    if (!publish) return { id, code: "" };

    expect((await asManager("PUT", `/admin/games/${id}/questions`, { questions: [question(1), question(2)] })).statusCode).toBe(200);
    const published = await asManager("POST", `/admin/games/${id}/publish`);
    expect(published.statusCode).toBe(200);
    return { id, code: published.json().code as string };
  }

  const exists = (id: string) =>
    client
      .collection("games")
      .getOne(id)
      .then(
        () => true,
        (err: { status?: number }) => (err.status === 404 ? false : Promise.reject(err)),
      );

  const questionCount = async (id: string) =>
    (
      await client.collection("quiz_questions").getFullList({
        filter: client.filter("quiz.game = {:id}", { id }),
      })
    ).length;

  const lookup = (code: string) => app.inject({ method: "GET", url: `/api/game/lookup?code=${code}` });

  it("deletes a draft with its questions", async () => {
    const { id } = await newGame(Date.now() + 120 * MIN, false);
    await asManager("PUT", `/admin/games/${id}/questions`, { questions: [question(1)] });
    expect(await questionCount(id)).toBe(1);

    const res = await asManager("DELETE", `/admin/games/${id}`);

    expect(res.statusCode).toBe(200);
    expect(await exists(id)).toBe(false);
    expect(await questionCount(id)).toBe(0);
  });

  it("deletes a published game with the fans who joined it and frees the PIN", async () => {
    const { id, code } = await newGame(Date.now() + 120 * MIN);
    // Fans can join from publish, hours before the start; this also warms the game cache.
    expect((await lookup(code)).statusCode).toBe(200);
    const joined = await app.inject({
      method: "POST",
      url: "/api/join",
      payload: { code, nickname: `Fan ${run}` },
    });
    expect(joined.statusCode).toBe(200);

    const res = await asManager("DELETE", `/admin/games/${id}`);

    expect(res.statusCode).toBe(200);
    expect(await exists(id)).toBe(false);
    expect(await questionCount(id)).toBe(0);
    // Its fans go with it (participants.game cascades), and so does the cached game: the PIN is unknown now.
    const fans = await client
      .collection("participants")
      .getFullList({ filter: client.filter("game = {:id}", { id }) });
    expect(fans).toHaveLength(0);
    expect((await lookup(code)).statusCode).toBe(404);
  });

  it("does not delete or edit a game in its last 10 seconds", async () => {
    const { id, code } = await newGame(Date.now() + 9_000);

    const open = await lookup(code);
    expect(open.statusCode).toBe(200);

    const del = await asManager("DELETE", `/admin/games/${id}`);
    expect(del.statusCode).toBe(409);
    expect(del.json()).toEqual({ error: "game_locked" });

    const edit = await asManager("PATCH", `/admin/games/${id}`, { title: "Renamed" });
    expect(edit.statusCode).toBe(409);
    const put = await asManager("PUT", `/admin/games/${id}/questions`, { questions: [question(9)] });
    expect(put.statusCode).toBe(409);

    expect(await exists(id)).toBe(true);
    expect(await questionCount(id)).toBe(2);
    expect((await client.collection("games").getOne(id)).title).toBe(`Delete test ${run}`);
  });

  it("does not delete a game that is live or ended", async () => {
    for (const status of ["live", "ended"] as const) {
      const game = await client.collection("games").create({
        club: clubId,
        title: `Running ${status} ${run}`,
        join_code: `${status === "live" ? "LV" : "ED"}${run.toUpperCase()}`,
        status,
        starts_at: new Date(Date.now() - 5 * MIN).toISOString(),
        joining_locked: false,
      });
      gameIds.push(game.id);

      const res = await asManager("DELETE", `/admin/games/${game.id}`);

      expect(res.statusCode).toBe(409);
      expect(res.json()).toEqual({ error: "game_locked" });
      expect(await exists(game.id)).toBe(true);
    }
  });

  it("starting a manual game locks it for deleting; it begins 10 s after the press", async () => {
    const { id, code } = await newGame(null);
    expect((await lookup(code)).statusCode).toBe(200);

    const before = Date.now();
    const started = await asManager("POST", `/admin/games/${id}/start-now`);
    expect(started.statusCode).toBe(200);
    expect(started.json().startsAt).toBeGreaterThanOrEqual(before + 10_000);
    expect(started.json().startsAt).toBeLessThanOrEqual(Date.now() + 10_000);

    const del = await asManager("DELETE", `/admin/games/${id}`);
    expect(del.statusCode).toBe(409);
    expect(await exists(id)).toBe(true);
    expect((await lookup(code)).statusCode).toBe(200);
  });

  it("deleting and starting at the same moment ends in one consistent state", async () => {
    const { id } = await newGame(null);

    const [del, start] = await Promise.all([
      asManager("DELETE", `/admin/games/${id}`),
      asManager("POST", `/admin/games/${id}/start-now`),
    ]);

    // Either the delete won (the start then finds no game) or the start won (the delete is locked).
    if (del.statusCode === 200) {
      expect(start.statusCode).toBe(404);
      expect(await exists(id)).toBe(false);
    } else {
      expect(start.statusCode).toBe(200);
      expect(del.statusCode).toBe(409);
      expect(await exists(id)).toBe(true);
    }
  });

  it("does not delete another club's game", async () => {
    const other = await client
      .collection("clubs")
      .create({ name: `Other ${run}`, slug: `other-${run}` });
    clubIds.push(other.id);
    const { createDraftGame } = await import("../../src/repo/admin-games.js");
    const foreign = await createDraftGame({
      clubId: other.id,
      locale: "en",
      title: `Foreign ${run}`,
      homeTeam: "H",
      opponent: "A",
      startsAt: Date.now(),
      manual: true,
    });
    gameIds.push(foreign.id);

    const res = await asManager("DELETE", `/admin/games/${foreign.id}`);

    expect(res.statusCode).toBe(404);
    expect(await exists(foreign.id)).toBe(true);
  });

  it("edits a published game before it starts and rebuilds its schedule", async () => {
    const { id } = await newGame(Date.now() + 120 * MIN);

    const put = await asManager("PUT", `/admin/games/${id}/questions`, {
      questions: [question(1), question(2), question(3)],
    });
    expect(put.statusCode).toBe(200);
    const patch = await asManager("PATCH", `/admin/games/${id}`, { title: `Renamed ${run}` });
    expect(patch.statusCode).toBe(200);

    const row = await client.collection("games").getOne(id);
    expect(row.title).toBe(`Renamed ${run}`);
    expect(row.schedule.questionCount).toBe(3);
    expect(await questionCount(id)).toBe(3);

    const empty = await asManager("PUT", `/admin/games/${id}/questions`, { questions: [] });
    expect(empty.statusCode).toBe(400);
    expect(await questionCount(id)).toBe(3);
  });
});
