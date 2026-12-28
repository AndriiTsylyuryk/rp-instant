import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";

const mocks = vi.hoisted(() => ({
  getAuthSession: vi.fn(),
  listClubGames: vi.fn(),
  getClubGame: vi.fn(),
  createDraftGame: vi.fn(),
  updateGameFields: vi.fn(),
  updateGameSchedule: vi.fn(),
  deleteGame: vi.fn(),
  refreshLiveGame: vi.fn(),
  dropLiveGame: vi.fn(),
  tryPublishGame: vi.fn(),
  getGameQuestionsAdmin: vi.fn(),
  replaceGameQuestions: vi.fn(),
  getGamePromos: vi.fn(),
  replaceGamePromos: vi.fn(),
  markBankUsed: vi.fn(),
  getClub: vi.fn(),
  updateClub: vi.fn(),
  generateQuestions: vi.fn(),
  moveStartsAt: vi.fn(),
  listBank: vi.fn(),
  ownBankIds: vi.fn(),
  createBankItem: vi.fn(),
  updateBankItem: vi.fn(),
  archiveBankItem: vi.fn(),
  invalidateGameById: vi.fn(),
  endLiveGame: vi.fn(),
  getGameStats: vi.fn(),
  setAttendance: vi.fn(),
  listClubFans: vi.fn(),
  getFanDetail: vi.fn(),
  getAnalytics: vi.fn(),
  getGameQuestions: vi.fn(),
  requestManagerPasswordReset: vi.fn(),
}));

vi.mock("../src/auth/session-store.js", () => ({
  getAuthSession: mocks.getAuthSession,
}));
vi.mock("../src/repo/managers.js", () => ({
  requestManagerPasswordReset: mocks.requestManagerPasswordReset,
}));
vi.mock("../src/repo/admin-games.js", () => ({
  listClubGames: mocks.listClubGames,
  getClubGame: mocks.getClubGame,
  createDraftGame: mocks.createDraftGame,
  updateGameFields: mocks.updateGameFields,
  updateGameSchedule: mocks.updateGameSchedule,
  deleteGame: mocks.deleteGame,
  tryPublishGame: mocks.tryPublishGame,
  getGameQuestionsAdmin: mocks.getGameQuestionsAdmin,
  replaceGameQuestions: mocks.replaceGameQuestions,
  getGamePromos: mocks.getGamePromos,
  replaceGamePromos: mocks.replaceGamePromos,
  markBankUsed: mocks.markBankUsed,
  setAttendance: mocks.setAttendance,
}));
vi.mock("../src/repo/fan-stats.js", () => ({
  listClubFans: mocks.listClubFans,
  getFanDetail: mocks.getFanDetail,
}));
vi.mock("../src/repo/analytics.js", () => ({
  getAnalytics: mocks.getAnalytics,
  getGameQuestions: mocks.getGameQuestions,
}));
vi.mock("../src/repo/game-stats.js", () => ({
  getGameStats: mocks.getGameStats,
}));
vi.mock("../src/repo/clubs.js", () => ({
  getClub: mocks.getClub,
  updateClub: mocks.updateClub,
}));
vi.mock("../src/admin/gemini.js", () => ({
  generateQuestions: mocks.generateQuestions,
}));
vi.mock("../src/repo/games.js", () => ({
  moveStartsAt: mocks.moveStartsAt,
}));
vi.mock("../src/repo/question-bank.js", () => ({
  listBank: mocks.listBank,
  ownBankIds: mocks.ownBankIds,
  createBankItem: mocks.createBankItem,
  updateBankItem: mocks.updateBankItem,
  archiveBankItem: mocks.archiveBankItem,
}));
vi.mock("../src/game-cache.js", () => ({
  invalidateGameById: mocks.invalidateGameById,
}));
vi.mock("../src/live-games.js", () => ({
  refreshLiveGame: mocks.refreshLiveGame,
  dropLiveGame: mocks.dropLiveGame,
  endLiveGame: mocks.endLiveGame,
}));

import { resetRateLimits } from "../src/auth/rate-limit.js";
import { registerErrorHandler } from "../src/errors.js";
import { adminRoutes } from "../src/routes/admin.js";

const NOW = Date.parse("2026-03-01T12:00:00.000Z");
const GAME_ID = "game00000000001";
const BANK_ID = "bank00000000001";
const ORIGIN = "http://localhost:5173";
const AUTH = { cookie: "rp_auth=manager_token" };
const WRITE = { ...AUTH, origin: ORIGIN };

let app: FastifyInstance;

function session(overrides: Record<string, unknown> = {}) {
  return {
    role: "manager",
    userId: "manager_1",
    profile: { clubId: "club_1", name: "Coach" },
    ...overrides,
  };
}

function makeGame(overrides: Record<string, unknown> = {}) {
  return {
    id: GAME_ID,
    clubId: "club_1",
    title: "Derby",
    homeTeam: "Flora",
    opponent: "Levadia",
    status: "draft",
    code: "",
    startsAt: NOW + 3_600_000,
    date: NOW + 3_600_000,
    screenToken: "S".repeat(24),
    finalTop: null,
    endedAt: null,
    ...overrides,
  };
}

const q = (n: number, bankId: string | null = null) => ({
  id: `q${n}`,
  position: n,
  text: `Question ${n}?`,
  options: ["A", "B", "C", "D"],
  correctOption: 0,
  bankId,
});

const body = (n: number) => ({
  text: `Question ${n}?`,
  options: ["A", "B", "C", "D"],
  correctOption: 0,
});

beforeEach(async () => {
  vi.resetAllMocks();
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  mocks.getAuthSession.mockResolvedValue(session());
  mocks.getClubGame.mockResolvedValue(makeGame());
  mocks.getGameQuestionsAdmin.mockResolvedValue([q(0), q(1)]);
  mocks.getGamePromos.mockResolvedValue([]);
  mocks.replaceGamePromos.mockResolvedValue("ok");
  mocks.tryPublishGame.mockResolvedValue("ok");
  mocks.ownBankIds.mockImplementation(async (_club: string, ids: string[]) => new Set(ids));

  app = Fastify();
  registerErrorHandler(app);
  await app.register(cookie);
  app.decorateRequest("auth", null);
  await app.register(adminRoutes, { prefix: "/api" });
  await app.ready();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
});

describe("access control", () => {
  it("requires a session", async () => {
    const res = await app.inject({ method: "GET", url: "/api/admin/games" });

    expect(res.statusCode).toBe(401);
  });

  it("rejects fans", async () => {
    mocks.getAuthSession.mockResolvedValue(session({ role: "fan" }));

    const res = await app.inject({ method: "GET", url: "/api/admin/games", headers: AUTH });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "forbidden" });
  });

  it("rejects a manager without a club", async () => {
    mocks.getAuthSession.mockResolvedValue(session({ profile: { clubId: null } }));

    const res = await app.inject({ method: "GET", url: "/api/admin/games", headers: AUTH });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "no_club" });
  });

  it("requires an allowed Origin for changes", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/api/admin/games/${GAME_ID}/end`,
      headers: AUTH,
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "bad_origin" });
  });

  it("treats another club's game as not found", async () => {
    mocks.getClubGame.mockResolvedValue(null);

    const res = await app.inject({
      method: "GET",
      url: `/api/admin/games/${GAME_ID}`,
      headers: AUTH,
    });

    expect(res.statusCode).toBe(404);
    expect(mocks.getClubGame).toHaveBeenCalledWith(GAME_ID, "club_1");
  });

  it("rejects a malformed game id", async () => {
    const res = await app.inject({ method: "GET", url: "/api/admin/games/nope", headers: AUTH });

    expect(res.statusCode).toBe(400);
  });
});

describe("games", () => {
  it("lists only the club's games", async () => {
    mocks.listClubGames.mockResolvedValue({ upcoming: [], previous: [], previousTotal: 0 });

    const res = await app.inject({ method: "GET", url: "/api/admin/games", headers: AUTH });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ upcoming: [], previous: [], previousTotal: 0 });
    expect(mocks.listClubGames).toHaveBeenCalledWith("club_1");
  });

  it("creates a draft of the club", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Flora", stadium: "Lilleküla", locale: "et" });
    mocks.createDraftGame.mockResolvedValue(makeGame());

    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: { title: "Derby", homeTeam: "Flora", opponent: "Levadia", startsAt: NOW + 3_600_000, manual: false },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.createDraftGame).toHaveBeenCalledWith({
      clubId: "club_1",
      title: "Derby",
      homeTeam: "Flora",
      opponent: "Levadia",
      startsAt: NOW + 3_600_000,
      manual: false,
    });
  });

  it("does not take a venue for the game: it is the club's", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Flora", stadium: "Lilleküla", locale: "et" });
    mocks.createDraftGame.mockResolvedValue(makeGame());

    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: {
        title: "Derby",
        homeTeam: "Flora",
        opponent: "Levadia",
        stadium: "Elsewhere",
        startsAt: NOW + 3_600_000,
        manual: false,
      },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.createDraftGame).toHaveBeenCalledWith({
      clubId: "club_1",
      title: "Derby",
      homeTeam: "Flora",
      opponent: "Levadia",
      startsAt: NOW + 3_600_000,
      manual: false,
    });
  });

  it("creates a game the manager starts by hand, with its planned day", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Flora", stadium: "Lilleküla", locale: "et" });
    mocks.createDraftGame.mockResolvedValue(makeGame({ startsAt: null }));

    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: { title: "Derby", homeTeam: "Flora", opponent: "Levadia", startsAt: NOW + 86_400_000, manual: true },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.createDraftGame).toHaveBeenCalledWith(
      expect.objectContaining({ startsAt: NOW + 86_400_000, manual: true }),
    );
  });

  it("needs a date even when the manager starts the game by hand", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: { title: "Derby", homeTeam: "Flora", opponent: "Levadia", startsAt: null, manual: true },
    });

    expect(res.statusCode).toBe(400);
    expect(mocks.createDraftGame).not.toHaveBeenCalled();
  });

  it("validates the first step", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: { title: "x", homeTeam: "Flora", opponent: "Levadia", startsAt: NOW, manual: false },
    });

    expect(res.statusCode).toBe(400);
    expect(mocks.createDraftGame).not.toHaveBeenCalled();
  });

  it("rejects a start time years in the future", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/admin/games",
      headers: WRITE,
      payload: { title: "Derby", homeTeam: "Flora", opponent: "Levadia", startsAt: 9e15, manual: false },
    });

    expect(res.statusCode).toBe(400);
    expect(mocks.createDraftGame).not.toHaveBeenCalled();
  });

  it("locks editing once the game is live", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "live" }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { title: "New title" },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "game_locked" });
  });

  it("edits a published game until its last 10 seconds", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 10_001 }),
    );
    mocks.updateGameFields.mockResolvedValue(makeGame({ status: "lobby", title: "New title" }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { title: "New title" },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.invalidateGameById).toHaveBeenCalledWith(GAME_ID, "ABC234");
    expect(mocks.refreshLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("does not take a venue: a patch with only one has nothing to update", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { stadium: "Elsewhere" },
    });

    expect(res.statusCode).toBe(400);
    expect(mocks.updateGameFields).not.toHaveBeenCalled();
  });

  it("locks editing from 10 seconds before the start", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 10_000 }),
    );

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { title: "New title" },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "game_locked" });
    expect(mocks.updateGameFields).not.toHaveBeenCalled();
  });

  it("lets the planned day of a game started by hand be in the past", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234", startsAt: null }));
    mocks.updateGameFields.mockResolvedValue(makeGame({ status: "lobby", startsAt: null }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { startsAt: NOW - 1000 },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.updateGameFields).toHaveBeenCalledWith(GAME_ID, { startsAt: NOW - 1000 });
  });

  it("lets a lobby game switch to a start by hand with a day in the past", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));
    mocks.updateGameFields.mockResolvedValue(makeGame({ status: "lobby", startsAt: null }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { startsAt: NOW - 1000, manual: true },
    });

    expect(res.statusCode).toBe(200);
  });

  it("does not switch how a game starts without a date", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234", startsAt: null }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { manual: false },
    });

    expect(res.statusCode).toBe(400);
    expect(mocks.updateGameFields).not.toHaveBeenCalled();
  });

  it("does not move a lobby game's start into the past", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));

    const res = await app.inject({
      method: "PATCH",
      url: `/api/admin/games/${GAME_ID}`,
      headers: WRITE,
      payload: { startsAt: NOW - 1000 },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "start_in_past" });
  });
});

describe("delete", () => {
  const del = () =>
    app.inject({ method: "DELETE", url: `/api/admin/games/${GAME_ID}`, headers: WRITE });

  it("deletes a draft", async () => {
    const res = await del();

    expect(res.statusCode).toBe(200);
    expect(mocks.deleteGame).toHaveBeenCalledWith(GAME_ID);
    expect(mocks.dropLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("deletes a published game before its last 10 seconds and frees its caches", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));

    const res = await del();

    expect(res.statusCode).toBe(200);
    expect(mocks.deleteGame).toHaveBeenCalledWith(GAME_ID);
    expect(mocks.invalidateGameById).toHaveBeenCalledWith(GAME_ID, "ABC234");
  });

  it("does not delete a game that is starting, live or ended", async () => {
    for (const game of [
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 10_000 }),
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW - 1000 }),
      makeGame({ status: "live", code: "ABC234" }),
      makeGame({ status: "ended", code: "ABC234" }),
    ]) {
      mocks.getClubGame.mockResolvedValue(game);
      const res = await del();
      expect(res.statusCode).toBe(409);
      expect(res.json()).toEqual({ error: "game_locked" });
    }
    expect(mocks.deleteGame).not.toHaveBeenCalled();
  });

  it("answers 404 for a game of another club", async () => {
    mocks.getClubGame.mockResolvedValue(null);

    const res = await del();

    expect(res.statusCode).toBe(404);
    expect(mocks.deleteGame).not.toHaveBeenCalled();
  });
});

describe("questions", () => {
  const put = (payload: unknown) =>
    app.inject({
      method: "PUT",
      url: `/api/admin/games/${GAME_ID}/questions`,
      headers: WRITE,
      payload: payload as Record<string, unknown>,
    });

  it("saves a draft's questions", async () => {
    const res = await put({ questions: [body(0), body(1)] });

    expect(res.statusCode).toBe(200);
    expect(mocks.replaceGameQuestions).toHaveBeenCalledWith(GAME_ID, expect.any(Array));
  });

  it("locks questions from 10 seconds before the start", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 10_000 }),
    );

    const res = await put({ questions: [body(0)] });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "game_locked" });
    expect(mocks.replaceGameQuestions).not.toHaveBeenCalled();
  });

  it("saves a published game's questions before it starts and rebuilds its schedule", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));

    const res = await put({ questions: [body(0), body(1)] });

    expect(res.statusCode).toBe(200);
    expect(mocks.replaceGameQuestions).toHaveBeenCalled();
    expect(mocks.updateGameSchedule).toHaveBeenCalledWith(
      GAME_ID,
      expect.objectContaining({ questionCount: 2 }),
    );
    expect(mocks.refreshLiveGame).toHaveBeenCalledWith(GAME_ID);
    expect(mocks.invalidateGameById).toHaveBeenCalledWith(GAME_ID, "ABC234");
  });

  it("does not let a published game lose all its questions", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));

    const res = await put({ questions: [] });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "no_questions" });
    expect(mocks.replaceGameQuestions).not.toHaveBeenCalled();
  });

  it("rejects invalid questions", async () => {
    const res = await put({ questions: [{ ...body(0), options: ["A", "B", "C"] }] });

    expect(res.statusCode).toBe(400);
    expect(mocks.replaceGameQuestions).not.toHaveBeenCalled();
  });

  it("rejects a bank question that belongs to another club", async () => {
    mocks.ownBankIds.mockResolvedValue(new Set());

    const res = await put({ questions: [{ ...body(0), bankId: BANK_ID }] });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "bad_bank_id" });
    expect(mocks.ownBankIds).toHaveBeenCalledWith("club_1", [BANK_ID]);
    expect(mocks.replaceGameQuestions).not.toHaveBeenCalled();
  });

  it("locks questions for a live game", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "live", code: "ABC234" }));

    const res = await put({ questions: [body(0)] });

    expect(res.statusCode).toBe(409);
  });
});

describe("promos", () => {
  const PROMO_ID = "promo0000000001";
  const promo = (overrides: Record<string, unknown> = {}) => ({
    text: "Which car do you drive?",
    options: ["Brand A", "Brand B", "Brand C", "None of these"],
    sponsorName: "Acme",
    ...overrides,
  });
  const saved = { id: PROMO_ID, ...promo(), logoUrl: null };
  const put = (promos: unknown[]) =>
    app.inject({
      method: "PUT",
      url: `/api/admin/games/${GAME_ID}/promos`,
      headers: WRITE,
      payload: { promos },
    });

  it("saves the promos with a new logo and answers with the saved ones", async () => {
    mocks.getGamePromos.mockResolvedValueOnce([]).mockResolvedValueOnce([saved]);
    const logo = { type: "image/png", data: Buffer.from("png").toString("base64") };

    const res = await put([promo({ logo })]);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ promos: [saved] });
    expect(mocks.replaceGamePromos).toHaveBeenCalledWith(GAME_ID, [promo({ logo })], []);
    // A draft has no schedule yet.
    expect(mocks.updateGameSchedule).not.toHaveBeenCalled();
  });

  it("rebuilds a published game's schedule with the promos first", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));
    mocks.getGamePromos.mockResolvedValue([saved]);

    const res = await put([promo({ id: PROMO_ID }), promo({ text: "And your bank?" })]);

    expect(res.statusCode).toBe(200);
    const schedule = mocks.updateGameSchedule.mock.calls[0][1];
    expect(schedule.questions.map((item: { kind: string }) => item.kind)).toEqual([
      "promo",
      "promo",
      "quiz",
      "quiz",
    ]);
    expect(schedule.questionCount).toBe(2);
    expect(mocks.refreshLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("refuses a promo id that is not this game's", async () => {
    const res = await put([promo({ id: PROMO_ID })]);

    expect(res.statusCode).toBe(400);
    expect(mocks.replaceGamePromos).not.toHaveBeenCalled();
  });

  it("refuses more promos than allowed", async () => {
    const res = await put([promo(), promo(), promo(), promo()]);

    expect(res.statusCode).toBe(400);
    expect(mocks.replaceGamePromos).not.toHaveBeenCalled();
  });

  it("refuses a logo of another type, or one PocketBase refused", async () => {
    const gif = { type: "image/gif", data: "R0lG" };
    expect((await put([promo({ logo: gif })])).statusCode).toBe(400);

    mocks.replaceGamePromos.mockResolvedValue("bad_logo");
    const res = await put([promo({ logo: { type: "image/png", data: "AAAA" } })]);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "bad_logo" });
  });

  it("takes a logo bigger than the default body limit", async () => {
    const data = Buffer.alloc(500 * 1024).toString("base64");

    const res = await put([promo({ logo: { type: "image/png", data } })]);

    expect(res.statusCode).toBe(200);
  });

  it("locks the promos from 10 seconds before the start", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 10_000 }),
    );

    const res = await put([promo()]);

    expect(res.statusCode).toBe(409);
    expect(mocks.replaceGamePromos).not.toHaveBeenCalled();
  });
});

describe("publish", () => {
  const publish = () =>
    app.inject({ method: "POST", url: `/api/admin/games/${GAME_ID}/publish`, headers: WRITE });

  it("generates a PIN, builds the schedule and opens the lobby", async () => {
    mocks.getGameQuestionsAdmin.mockResolvedValue([q(0, BANK_ID), q(1), q(2, BANK_ID)]);
    mocks.getGamePromos.mockResolvedValue([{ id: "promo0000000001" }]);

    const res = await publish();

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ code: expect.stringMatching(/^[A-Z0-9]{6}$/), screenToken: "S".repeat(24) });
    expect(mocks.tryPublishGame).toHaveBeenCalledWith(GAME_ID, {
      code: res.json().code,
      schedule: expect.objectContaining({ questionCount: 3 }),
    });
    // The promo opens the game and is not counted as a question.
    expect(mocks.tryPublishGame.mock.calls[0][1].schedule.questions[0].kind).toBe("promo");
    expect(mocks.markBankUsed).toHaveBeenCalledWith([BANK_ID, BANK_ID]);
    expect(mocks.invalidateGameById).toHaveBeenCalledWith(GAME_ID, res.json().code);
  });

  it("publishes a game that starts by hand", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ startsAt: null }));

    const res = await publish();

    expect(res.statusCode).toBe(200);
    expect(mocks.tryPublishGame).toHaveBeenCalledWith(GAME_ID, {
      code: res.json().code,
      schedule: expect.objectContaining({ questionCount: 2 }),
    });
    // Its clock runs in the engine from now on, watched or not.
    expect(mocks.refreshLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("retries with a new PIN when the code is already taken", async () => {
    mocks.tryPublishGame.mockResolvedValueOnce("code_taken").mockResolvedValueOnce("ok");

    const res = await publish();

    expect(res.statusCode).toBe(200);
    expect(mocks.tryPublishGame).toHaveBeenCalledTimes(2);
    const [first, second] = mocks.tryPublishGame.mock.calls.map((call) => call[1].code);
    expect(first).not.toBe(second);
  });

  it("gives up after repeated collisions", async () => {
    mocks.tryPublishGame.mockResolvedValue("code_taken");

    const res = await publish();

    expect(res.statusCode).toBe(503);
    expect(res.json()).toEqual({ error: "code_unavailable" });
  });

  it("needs questions", async () => {
    mocks.getGameQuestionsAdmin.mockResolvedValue([]);

    const res = await publish();

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "no_questions" });
  });

  it("needs a start time in the future", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ startsAt: NOW + 1000 }));

    const res = await publish();

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "start_in_past" });
  });

  it("cannot be published twice", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "lobby", code: "ABC234" }));

    const res = await publish();

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "already_published" });
    expect(mocks.tryPublishGame).not.toHaveBeenCalled();
  });
});

describe("start and end", () => {
  const post = (action: string) =>
    app.inject({ method: "POST", url: `/api/admin/games/${GAME_ID}/${action}`, headers: WRITE });

  it("starts a game waiting for a manual start in 10 s, pushed to every socket at once", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: null }),
    );

    const res = await post("start-now");

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ startsAt: NOW + 10_000 });
    expect(mocks.moveStartsAt).toHaveBeenCalledWith(
      GAME_ID,
      new Date(NOW + 10_000).toISOString(),
    );
    expect(mocks.invalidateGameById).toHaveBeenCalledWith(GAME_ID, "ABC234");
    expect(mocks.refreshLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("starts a scheduled game in 10 s when its set time is still far away", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 3_600_000 }),
    );

    const res = await post("start-now");

    expect(res.json()).toEqual({ startsAt: NOW + 10_000 });
  });

  it("does not push back a start that is already sooner", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW + 2_000 }),
    );

    const res = await post("start-now");

    expect(res.json()).toEqual({ startsAt: NOW + 2_000 });
  });

  it("does not restart a game whose start time already passed", async () => {
    mocks.getClubGame.mockResolvedValue(
      makeGame({ status: "lobby", code: "ABC234", startsAt: NOW - 1000 }),
    );

    const res = await post("start-now");

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "already_started" });
    expect(mocks.moveStartsAt).not.toHaveBeenCalled();
  });

  it("cannot start a draft or a running game early", async () => {
    expect((await post("start-now")).statusCode).toBe(409);

    mocks.getClubGame.mockResolvedValue(makeGame({ status: "live", code: "ABC234" }));
    expect((await post("start-now")).statusCode).toBe(409);
    expect(mocks.moveStartsAt).not.toHaveBeenCalled();
  });

  it("ends a running game through the engine", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "live", code: "ABC234" }));

    const res = await post("end");

    expect(res.statusCode).toBe(200);
    expect(mocks.endLiveGame).toHaveBeenCalledWith(GAME_ID);
  });

  it("cannot end a draft or an already ended game", async () => {
    expect((await post("end")).statusCode).toBe(409);

    mocks.getClubGame.mockResolvedValue(makeGame({ status: "ended" }));
    expect((await post("end")).statusCode).toBe(409);
    expect(mocks.endLiveGame).not.toHaveBeenCalled();
  });

  it("returns the top players of an ended game", async () => {
    const finalTop = [{ rank: 1, nickname: "trinity", score: 900 }];
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "ended", finalTop }));

    const res = await app.inject({ method: "GET", url: `/api/admin/games/${GAME_ID}`, headers: AUTH });

    expect(res.json().game.finalTop).toEqual(finalTop);
  });

  it("returns stats only for an ended game", async () => {
    const stats = { played: 3, newSignups: 1, anonymous: 1, returningFans: 1, correctAnswers: 6, winnerCorrect: 4 };
    mocks.getGameStats.mockResolvedValue(stats);

    mocks.getClubGame.mockResolvedValue(makeGame({ status: "ended" }));
    const ended = await app.inject({ method: "GET", url: `/api/admin/games/${GAME_ID}`, headers: AUTH });
    expect(ended.json().stats).toEqual(stats);

    mocks.getClubGame.mockResolvedValue(makeGame({ status: "live" }));
    const live = await app.inject({ method: "GET", url: `/api/admin/games/${GAME_ID}`, headers: AUTH });
    expect(live.json().stats).toBeNull();
    expect(mocks.getGameStats).toHaveBeenCalledTimes(1);
  });
});

describe("attendance", () => {
  const put = (payload: unknown, headers = WRITE) =>
    app.inject({
      method: "PUT",
      url: `/api/admin/games/${GAME_ID}/attendance`,
      headers,
      payload: payload as Record<string, unknown>,
    });

  it("saves how many people were in the arena", async () => {
    mocks.getClubGame.mockResolvedValue(makeGame({ status: "ended" }));

    const res = await put({ attendance: 687 });

    expect(res.statusCode).toBe(200);
    expect(mocks.setAttendance).toHaveBeenCalledWith(GAME_ID, 687);
  });

  it("rejects a number that is not a whole count of people", async () => {
    for (const attendance of [0, -3, 12.5, 1_000_001, "687", null]) {
      expect((await put({ attendance })).statusCode).toBe(400);
    }
    expect((await put({})).statusCode).toBe(400);
    expect(mocks.setAttendance).not.toHaveBeenCalled();
  });

  it("answers 404 for a game of another club", async () => {
    mocks.getClubGame.mockResolvedValue(null);

    const res = await put({ attendance: 687 });

    expect(res.statusCode).toBe(404);
    expect(mocks.getClubGame).toHaveBeenCalledWith(GAME_ID, "club_1");
    expect(mocks.setAttendance).not.toHaveBeenCalled();
  });

  it("requires an allowed Origin", async () => {
    const res = await put({ attendance: 687 }, AUTH);

    expect(res.statusCode).toBe(403);
    expect(mocks.setAttendance).not.toHaveBeenCalled();
  });
});

describe("fans", () => {
  it("lists the club's fans with defaults and the given filters", async () => {
    mocks.listClubFans.mockResolvedValue({ items: [], page: 1, totalPages: 1, totalItems: 0 });

    await app.inject({ method: "GET", url: "/api/admin/fans", headers: AUTH });
    expect(mocks.listClubFans).toHaveBeenLastCalledWith("club_1", {
      page: 1,
      perPage: 10,
      filter: "everyone",
      sort: "points",
      order: "desc",
    });

    await app.inject({
      method: "GET",
      url: "/api/admin/fans?filter=regulars&q=%20kask%20&sort=games&order=asc&page=2",
      headers: AUTH,
    });
    expect(mocks.listClubFans).toHaveBeenLastCalledWith("club_1", {
      page: 2,
      perPage: 10,
      filter: "regulars",
      q: "kask",
      sort: "games",
      order: "asc",
    });
  });

  it("rejects an unknown sort field", async () => {
    const res = await app.inject({ method: "GET", url: "/api/admin/fans?sort=email", headers: AUTH });
    expect(res.statusCode).toBe(400);
  });

  it("returns a fan's detail and answers 404 for a fan outside the club", async () => {
    const detail = { fan: { id: "fan000000000001", nickname: "kask" }, games: [] };
    mocks.getFanDetail.mockResolvedValueOnce(detail);
    const ok = await app.inject({ method: "GET", url: "/api/admin/fans/fan000000000001", headers: AUTH });
    expect(ok.json()).toEqual(detail);
    expect(mocks.getFanDetail).toHaveBeenCalledWith("fan000000000001", "club_1");

    mocks.getFanDetail.mockResolvedValueOnce(null);
    const missing = await app.inject({ method: "GET", url: "/api/admin/fans/fan000000000002", headers: AUTH });
    expect(missing.statusCode).toBe(404);
  });
});

describe("analytics", () => {
  it("passes the date range and rejects a reversed or invalid one", async () => {
    mocks.getAnalytics.mockResolvedValue({ games: [], truncated: false, cameBack: 0 });

    await app.inject({ method: "GET", url: "/api/admin/analytics", headers: AUTH });
    expect(mocks.getAnalytics).toHaveBeenLastCalledWith("club_1", {});

    await app.inject({ method: "GET", url: "/api/admin/analytics?from=1000&to=2000", headers: AUTH });
    expect(mocks.getAnalytics).toHaveBeenLastCalledWith("club_1", { from: 1000, to: 2000 });

    for (const query of ["from=2000&to=1000", "from=abc"]) {
      const res = await app.inject({ method: "GET", url: `/api/admin/analytics?${query}`, headers: AUTH });
      expect(res.statusCode).toBe(400);
    }
  });

  it("returns a game's question stats and 404 for a foreign game", async () => {
    mocks.getGameQuestions.mockResolvedValueOnce({ gameId: "game00000000001", questions: [] });
    const ok = await app.inject({ method: "GET", url: "/api/admin/analytics/games/game00000000001/questions", headers: AUTH });
    expect(ok.statusCode).toBe(200);
    expect(mocks.getGameQuestions).toHaveBeenCalledWith("game00000000001", "club_1");

    mocks.getGameQuestions.mockResolvedValueOnce(null);
    const missing = await app.inject({ method: "GET", url: "/api/admin/analytics/games/game00000000002/questions", headers: AUTH });
    expect(missing.statusCode).toBe(404);
  });
});

describe("question bank", () => {
  it("lists the club's bank with filters", async () => {
    mocks.listBank.mockResolvedValue({ items: [], page: 1, totalPages: 1, totalItems: 0 });

    const res = await app.inject({
      method: "GET",
      url: "/api/admin/bank?topic=history&q=derby&page=2",
      headers: AUTH,
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.listBank).toHaveBeenCalledWith("club_1", {
      page: 2,
      perPage: 10,
      topic: "history",
      q: "derby",
    });
  });

  it("saves a question to the bank for the manager's club", async () => {
    mocks.createBankItem.mockResolvedValue({ id: BANK_ID });

    const res = await app.inject({
      method: "POST",
      url: "/api/admin/bank",
      headers: WRITE,
      payload: { topic: "club", ...body(0), origin: "saved_from_game" },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.createBankItem).toHaveBeenCalledWith(
      "club_1",
      expect.objectContaining({ topic: "club", origin: "saved_from_game" }),
    );
  });

  it("returns 404 when editing or deleting someone else's question", async () => {
    mocks.updateBankItem.mockResolvedValue(null);
    mocks.archiveBankItem.mockResolvedValue(false);

    const patch = await app.inject({
      method: "PATCH",
      url: `/api/admin/bank/${BANK_ID}`,
      headers: WRITE,
      payload: { text: "Another text" },
    });
    const del = await app.inject({
      method: "DELETE",
      url: `/api/admin/bank/${BANK_ID}`,
      headers: WRITE,
    });

    expect(patch.statusCode).toBe(404);
    expect(del.statusCode).toBe(404);
    expect(mocks.updateBankItem).toHaveBeenCalledWith(BANK_ID, "club_1", { text: "Another text" });
  });

  it("archives a question", async () => {
    mocks.archiveBankItem.mockResolvedValue(true);

    const res = await app.inject({
      method: "DELETE",
      url: `/api/admin/bank/${BANK_ID}`,
      headers: WRITE,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });
});

describe("club settings", () => {
  it("updates the default stadium of the manager's club", async () => {
    mocks.updateClub.mockResolvedValue({ id: "club_1", stadium: "New Arena" });

    const res = await app.inject({
      method: "PATCH",
      url: "/api/admin/club",
      headers: WRITE,
      payload: { stadium: "New Arena" },
    });

    expect(res.statusCode).toBe(200);
    expect(mocks.updateClub).toHaveBeenCalledWith("club_1", { stadium: "New Arena" });
  });

  it("sets the sport and rejects an unknown one", async () => {
    mocks.updateClub.mockResolvedValue({ id: "club_1", sport: "basketball" });

    const ok = await app.inject({
      method: "PATCH",
      url: "/api/admin/club",
      headers: WRITE,
      payload: { sport: "basketball" },
    });
    const bad = await app.inject({
      method: "PATCH",
      url: "/api/admin/club",
      headers: WRITE,
      payload: { sport: "curling" },
    });

    expect(ok.statusCode).toBe(200);
    expect(mocks.updateClub).toHaveBeenCalledWith("club_1", { sport: "basketball" });
    expect(bad.statusCode).toBe(400);
  });

  it("renames the club and sets its language in one save, with the text tidied", async () => {
    mocks.updateClub.mockResolvedValue({ id: "club_1", name: "Tallinna Flora", locale: "en" });

    const res = await app.inject({
      method: "PATCH",
      url: "/api/admin/club",
      headers: WRITE,
      payload: { name: "  Tallinna   Flora ", stadium: "", sport: "football", locale: "en" },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().club.name).toBe("Tallinna Flora");
    expect(mocks.updateClub).toHaveBeenCalledWith("club_1", {
      name: "Tallinna Flora",
      stadium: "",
      sport: "football",
      locale: "en",
    });
  });

  it("rejects an empty or too long name, an unknown language and an empty change", async () => {
    const save = (payload: object) =>
      app.inject({ method: "PATCH", url: "/api/admin/club", headers: WRITE, payload });

    expect((await save({ name: "   " })).statusCode).toBe(400);
    expect((await save({ name: "a".repeat(61) })).statusCode).toBe(400);
    expect((await save({ locale: "fr" })).statusCode).toBe(400);
    expect((await save({})).statusCode).toBe(400);
    expect(mocks.updateClub).not.toHaveBeenCalled();
  });
});

describe("password reset link for a signed-in manager", () => {
  const ask = () =>
    app.inject({ method: "POST", url: "/api/admin/password/reset-link", headers: WRITE });

  beforeEach(() => {
    resetRateLimits();
    mocks.getAuthSession.mockResolvedValue(
      session({ profile: { clubId: "club_1", name: "Coach", email: "coach@flora.ee" } }),
    );
  });

  it("emails the link to the address of the session, never to one from the request", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/admin/password/reset-link",
      headers: WRITE,
      payload: { email: "someone@else.ee" },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.requestManagerPasswordReset).toHaveBeenCalledOnce();
    expect(mocks.requestManagerPasswordReset).toHaveBeenCalledWith("coach@flora.ee");
  });

  it("says so when the mail could not be sent", async () => {
    mocks.requestManagerPasswordReset.mockRejectedValue(new Error("smtp down"));

    const res = await ask();

    expect(res.statusCode).toBe(502);
    expect(res.json()).toEqual({ error: "email_failed" });
  });

  it("has nothing to send to when the session carries no address", async () => {
    mocks.getAuthSession.mockResolvedValue(session({ profile: { clubId: "club_1", email: null } }));

    const res = await ask();

    expect(res.statusCode).toBe(409);
    expect(mocks.requestManagerPasswordReset).not.toHaveBeenCalled();
  });

  it("is only for managers, and 3 links in 15 minutes are enough", async () => {
    mocks.getAuthSession.mockResolvedValue(session({ role: "fan" }));
    expect((await ask()).statusCode).toBe(403);

    mocks.getAuthSession.mockResolvedValue(
      session({ profile: { clubId: "club_1", email: "coach@flora.ee" } }),
    );
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await ask()).statusCode);

    expect(statuses).toEqual([200, 200, 200, 429]);
  });
});

describe("AI question drafts", () => {
  const ask = (payload: unknown) =>
    app.inject({
      method: "POST",
      url: "/api/admin/ai/questions",
      headers: WRITE,
      payload: payload as object,
    });

  it("drafts questions for the club's sport and language", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Kalev", locale: "et", sport: "volleyball" });
    mocks.generateQuestions.mockResolvedValue([body(1)]);

    const res = await ask({ count: 3, avoid: ["  Old   question? "] });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ questions: [body(1)] });
    expect(mocks.generateQuestions).toHaveBeenCalledWith({
      sport: "volleyball",
      locale: "et",
      count: 3,
      avoid: ["Old question?"],
    });
  });

  it("hands out the ready-made questions of a sport that has them, without the model", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Kalev", locale: "en", sport: "basketball" });

    const res = await ask({ count: 4, avoid: ["kes leiutas korvpalli?"] });

    expect(res.statusCode).toBe(200);
    const { questions } = res.json() as { questions: Array<{ text: string; options: string[] }> };
    expect(questions).toHaveLength(4);
    expect(questions.map((q) => q.text)).not.toContain("Kes leiutas korvpalli?");
    expect(questions.every((q) => q.options.length === 4)).toBe(true);
    expect(mocks.generateQuestions).not.toHaveBeenCalled();
  });

  it("asks the manager to pick a sport first", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Kalev", locale: "et", sport: "" });

    const res = await ask({ count: 3 });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "sport_required" });
    expect(mocks.generateQuestions).not.toHaveBeenCalled();
  });

  it("validates the count", async () => {
    expect((await ask({ count: 0 })).statusCode).toBe(400);
    expect((await ask({ count: 11 })).statusCode).toBe(400);
  });

  it("allows 10 drafts an hour per manager", async () => {
    mocks.getClub.mockResolvedValue({ id: "club_1", name: "Kalev", locale: "et", sport: "basketball" });
    mocks.generateQuestions.mockResolvedValue([body(1)]);
    mocks.getAuthSession.mockResolvedValue(session({ userId: "manager_ai_limit" }));

    const statuses = [];
    for (let i = 0; i < 11; i++) statuses.push((await ask({ count: 1 })).statusCode);

    expect(statuses.slice(0, 10).every((s) => s === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
  });
});
