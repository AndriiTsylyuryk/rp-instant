import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import { buildSchedule } from "@rp/shared";

const mocks = vi.hoisted(() => ({
  getCachedGameByCode: vi.fn(),
  getCachedGameById: vi.fn(),
  createParticipant: vi.fn(),
  getParticipantByToken: vi.fn(),
  linkParticipantToFan: vi.fn(),
  revokeParticipantSession: vi.fn(),
  getAuthSession: vi.fn(),
  getSession: vi.fn(),
  putSession: vi.fn(),
  invalidateSession: vi.fn(),
  addLivePlayer: vi.fn(),
}));

vi.mock("../src/repo/games.js", () => ({}));

vi.mock("../src/repo/pb.js", () => ({
  pb: {},
  withPb: (fn: (client: unknown) => Promise<unknown>) => fn({}),
}));

vi.mock("../src/game-cache.js", () => ({
  getCachedGameByCode: mocks.getCachedGameByCode,
  getCachedGameById: mocks.getCachedGameById,
}));

vi.mock("../src/repo/participants.js", () => ({
  createParticipant: mocks.createParticipant,
  getParticipantByToken: mocks.getParticipantByToken,
  linkParticipantToFan: mocks.linkParticipantToFan,
  revokeParticipantSession: mocks.revokeParticipantSession,
}));

vi.mock("../src/auth/session-store.js", () => ({
  getAuthSession: mocks.getAuthSession,
}));

vi.mock("../src/session-cache.js", () => ({
  getSession: mocks.getSession,
  putSession: mocks.putSession,
  invalidateSession: mocks.invalidateSession,
}));

vi.mock("../src/live-games.js", () => ({
  addLivePlayer: mocks.addLivePlayer,
}));

import { generateJoinCode } from "../src/admin/join-code.js";
import { playRoutes } from "../src/routes/play.js";
import type { Game } from "../src/repo/games.js";

const BASE = Date.parse("2026-01-01T12:00:00.000Z");
const PLAY_COOKIE = "rp_play=token_1";

let app: FastifyInstance;

function makeGame(overrides: Partial<Game> = {}): Game {
  return {
    id: "game_1",
    clubId: "club_1",
    title: "Derby",
    code: "123456",
    status: "lobby",
    locale: "et",
    startsAt: null,
    endedAt: null,
    schedule: null,
    joiningLocked: false,
    lobbyMinutes: 5,
    sponsor: null,
    ...overrides,
  };
}

/** A lobby game whose countdown has begun, so players can join. */
function openGame(overrides: Partial<Game> = {}): Game {
  return makeGame({ startsAt: BASE + 60_000, ...overrides });
}

function makeParticipant(overrides: Record<string, unknown> = {}) {
  return {
    id: "participant_1",
    gameId: "game_1",
    nickname: "neo",
    score: 5,
    hidden: false,
    fanId: null,
    ...overrides,
  };
}

function makeSession(overrides: Record<string, unknown> = {}) {
  return {
    id: "participant_1",
    gameId: "game_1",
    nickname: "neo",
    fanId: null,
    ...overrides,
  };
}

function useTime(now: number = BASE) {
  vi.spyOn(Date, "now").mockReturnValue(now);
}

beforeEach(async () => {
  vi.resetAllMocks();
  mocks.addLivePlayer.mockResolvedValue(undefined);

  app = Fastify();
  await app.register(cookie);
  await app.register(playRoutes, { prefix: "/api" });
  await app.ready();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
});

describe("GET /api/game/lookup", () => {
  const lookup = (code: string) =>
    app.inject({ method: "GET", url: `/api/game/lookup?code=${code}` });

  it("rejects malformed codes without touching the cache", async () => {
    for (const code of ["123", "12345", "1234567", "ABC123", "ab%20cd!", "1".repeat(40)]) {
      const res = await lookup(code);
      expect(res.statusCode).toBe(404);
    }
    expect(mocks.getCachedGameByCode).not.toHaveBeenCalled();
  });

  it("looks up every code the generator makes", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(null);

    for (let i = 0; i < 20; i += 1) {
      await lookup(generateJoinCode());
    }

    expect(mocks.getCachedGameByCode).toHaveBeenCalledTimes(20);
  });

  it("returns not_found for a missing or draft game", async () => {
    mocks.getCachedGameByCode.mockResolvedValueOnce(null);
    expect((await lookup("123456")).statusCode).toBe(404);

    mocks.getCachedGameByCode.mockResolvedValueOnce(
      openGame({ status: "draft" }),
    );
    expect((await lookup("123456")).statusCode).toBe(404);
  });

  it("returns game_ended for ended and cancelled games", async () => {
    for (const status of ["ended", "cancelled"] as const) {
      mocks.getCachedGameByCode.mockResolvedValueOnce(openGame({ status }));
      const res = await lookup("123456");
      expect(res.statusCode).toBe(410);
      expect(res.json()).toEqual({ error: "game_ended" });
    }
  });

  it("is not open before the countdown starts", async () => {
    useTime(BASE);
    for (const startsAt of [null, BASE + 3 * 60_000 + 1]) {
      mocks.getCachedGameByCode.mockResolvedValueOnce(makeGame({ startsAt }));
      const res = await lookup("123456");
      expect(res.statusCode).toBe(403);
      expect(res.json()).toEqual({ error: "not_open_yet" });
    }
  });

  it("opens exactly when the countdown starts", async () => {
    useTime(BASE);
    mocks.getCachedGameByCode.mockResolvedValueOnce(makeGame({ startsAt: BASE + 3 * 60_000 }));

    expect((await lookup("123456")).statusCode).toBe(200);
  });

  it("returns joining_locked when joining is closed", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(
      openGame({ joiningLocked: true }),
    );

    const res = await lookup("123456");

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "joining_locked" });
  });

  it("returns only the title and sponsor of a joinable game", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(
      openGame({ sponsor: { name: "Acme", logoUrl: null } }),
    );

    const res = await lookup("123456");

    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(mocks.getCachedGameByCode).toHaveBeenCalledWith("123456");
    expect(res.json()).toEqual({
      title: "Derby",
      sponsor: { name: "Acme", logoUrl: null },
    });
  });
});

describe("POST /api/join", () => {
  async function join(payload: Record<string, unknown>, cookieHeader?: string) {
    return app.inject({
      method: "POST",
      url: "/api/join",
      payload,
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
    });
  }

  it("rejects a malformed code without touching the cache", async () => {
    for (const code of ["no", "ABC123"]) {
      const res = await join({ code, nickname: "player" });

      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({ error: "not_found" });
    }
    expect(mocks.getCachedGameByCode).not.toHaveBeenCalled();
  });

  it("rejects nicknames outside the allowed length", async () => {
    const short = await join({ code: "123456", nickname: "neo" });
    expect(short.statusCode).toBe(400);
    expect(short.json()).toEqual({ error: "bad_nickname" });

    const long = await join({ code: "123456", nickname: "a".repeat(21) });
    expect(long.statusCode).toBe(400);
    expect(long.json()).toEqual({ error: "bad_nickname" });
  });

  it("returns not_found for a missing game", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(null);

    const res = await join({ code: "123456", nickname: "player" });

    expect(res.statusCode).toBe(404);
  });

  it("returns game_ended for ended and cancelled games", async () => {
    for (const status of ["ended", "cancelled"] as const) {
      mocks.getCachedGameByCode.mockResolvedValueOnce(openGame({ status }));
      const res = await join({ code: "123456", nickname: "player" });
      expect(res.statusCode).toBe(410);
      expect(res.json()).toEqual({ error: "game_ended" });
    }
  });

  it("does not let anyone join before the countdown starts", async () => {
    useTime(BASE);
    mocks.getCachedGameByCode.mockResolvedValue(makeGame({ startsAt: null }));

    const res = await join({ code: "123456", nickname: "player" });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "not_open_yet" });
    expect(mocks.createParticipant).not.toHaveBeenCalled();
  });

  it("returns joining_locked when joining is locked", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(
      openGame({ joiningLocked: true }),
    );

    const res = await join({ code: "123456", nickname: "player" });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "joining_locked" });
  });

  it("reuses an existing participant from the same game", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.getParticipantByToken.mockResolvedValue(makeParticipant());

    const res = await join(
      { code: "123456", nickname: "player" },
      "rp_play=token_1",
    );

    expect(res.statusCode).toBe(200);
    expect(mocks.getParticipantByToken).toHaveBeenCalledWith("token_1");
    expect(mocks.createParticipant).not.toHaveBeenCalled();
    expect(mocks.putSession).not.toHaveBeenCalled();
    expect(mocks.addLivePlayer).not.toHaveBeenCalled();
    expect(res.json()).toEqual({
      me: { id: "participant_1", nickname: "neo", score: 5 },
    });
  });

  it("does not reuse a participant from another game", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.getParticipantByToken.mockResolvedValue(
      makeParticipant({ gameId: "other_game" }),
    );
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant(),
      sessionToken: "new_token",
    });

    const res = await join(
      { code: "123456", nickname: "player" },
      "rp_play=token_1",
    );

    expect(res.statusCode).toBe(200);
    expect(mocks.createParticipant).toHaveBeenCalledWith("game_1", "player");
  });

  it("returns conflict when the nickname is taken", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.createParticipant.mockResolvedValue({
      ok: false,
      reason: "nickname_taken",
    });

    const res = await join({ code: "123456", nickname: "player" });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "nickname_taken" });
  });

  it("creates a participant and sets the play cookie", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant({ score: 0 }),
      sessionToken: "new_token",
    });

    const res = await join({ code: "123456", nickname: "  player  " });

    expect(res.statusCode).toBe(200);
    expect(mocks.createParticipant).toHaveBeenCalledWith("game_1", "player");
    expect(mocks.putSession).toHaveBeenCalledWith("new_token", {
      id: "participant_1",
      gameId: "game_1",
      nickname: "neo",
      fanId: null,
    });
    // Counted by the running game at once, before its socket opens.
    expect(mocks.addLivePlayer).toHaveBeenCalledWith(
      "game_1",
      expect.objectContaining({ id: "participant_1", nickname: "neo" }),
    );
    expect(res.json()).toEqual({
      me: { id: "participant_1", nickname: "neo", score: 0 },
    });
    expect(res.headers["set-cookie"]).toContain("rp_play=new_token");
  });
});

describe("POST /api/join as a logged-in fan", () => {
  const AUTH_COOKIE_HEADER = "rp_auth=auth_token";

  async function join(cookieHeader: string) {
    return app.inject({
      method: "POST",
      url: "/api/join",
      payload: { code: "123456", nickname: "player" },
      headers: { cookie: cookieHeader },
    });
  }

  it("links the new participant to the fan account", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.getAuthSession.mockResolvedValue({ role: "fan", userId: "fan_1" });
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant({ score: 0, fanId: "fan_1" }),
      sessionToken: "new_token",
    });

    const res = await join(AUTH_COOKIE_HEADER);

    expect(res.statusCode).toBe(200);
    expect(mocks.getAuthSession).toHaveBeenCalledWith("auth_token");
    expect(mocks.createParticipant).toHaveBeenCalledWith(
      "game_1",
      "player",
      "fan_1",
    );
    expect(mocks.putSession).toHaveBeenCalledWith(
      "new_token",
      expect.objectContaining({ fanId: "fan_1" }),
    );
  });

  it("does not link managers", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.getAuthSession.mockResolvedValue({ role: "manager", userId: "m_1" });
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant({ score: 0 }),
      sessionToken: "new_token",
    });

    await join(AUTH_COOKIE_HEADER);

    expect(mocks.createParticipant).toHaveBeenCalledWith("game_1", "player");
  });

  it("does not look up an auth session for guests", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant({ score: 0 }),
      sessionToken: "new_token",
    });

    await app.inject({
      method: "POST",
      url: "/api/join",
      payload: { code: "123456", nickname: "player" },
    });

    expect(mocks.getAuthSession).not.toHaveBeenCalled();
  });

  it("links an already joined guest who logged in afterwards", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.getAuthSession.mockResolvedValue({ role: "fan", userId: "fan_1" });
    mocks.getParticipantByToken.mockResolvedValue(makeParticipant());

    const res = await join(`${AUTH_COOKIE_HEADER}; rp_play=token_1`);

    expect(res.statusCode).toBe(200);
    expect(mocks.linkParticipantToFan).toHaveBeenCalledWith(
      "participant_1",
      "fan_1",
    );
    expect(mocks.invalidateSession).toHaveBeenCalledWith("token_1");
    expect(mocks.createParticipant).not.toHaveBeenCalled();
  });
});

describe("play cookie lifetime", () => {
  it("sets a 24h cookie when joining", async () => {
    mocks.getCachedGameByCode.mockResolvedValue(openGame());
    mocks.createParticipant.mockResolvedValue({
      ok: true,
      participant: makeParticipant({ score: 0 }),
      sessionToken: "new_token",
    });

    const res = await app.inject({
      method: "POST",
      url: "/api/join",
      payload: { code: "123456", nickname: "player" },
    });

    expect(res.headers["set-cookie"]).toContain("Max-Age=86400");
  });
});

describe("POST /api/play/skip-login", () => {
  function finalGame(): Game {
    const schedule = buildSchedule([{ kind: "quiz" }]);
    return makeGame({
      status: "live",
      startsAt: BASE - schedule.endsAt - 1000,
      schedule,
    });
  }

  function skip(cookieHeader: string | null = PLAY_COOKIE) {
    return app.inject({
      method: "POST",
      url: "/api/play/skip-login",
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
    });
  }

  it("is idempotent without a play cookie", async () => {
    const res = await skip(null);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.revokeParticipantSession).not.toHaveBeenCalled();
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("clears a stale play session", async () => {
    mocks.getSession.mockResolvedValue(null);

    const res = await skip("rp_play=stale");

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.invalidateSession).toHaveBeenCalledWith("stale");
    expect(res.headers["set-cookie"]).toContain("rp_play=;");
  });

  it("revokes the participant and clears the cookie at game over", async () => {
    useTime(BASE);
    mocks.getSession.mockResolvedValue(makeSession());
    mocks.getCachedGameById.mockResolvedValue(finalGame());

    const res = await skip();

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.revokeParticipantSession).toHaveBeenCalledWith(
      "participant_1",
    );
    expect(mocks.invalidateSession).toHaveBeenCalledWith("token_1");
    expect(res.headers["set-cookie"]).toContain("rp_play=;");
  });

  it("rejects account-owned participation", async () => {
    useTime(BASE);
    mocks.getSession.mockResolvedValue(makeSession({ fanId: "fan_1" }));
    mocks.getCachedGameById.mockResolvedValue(finalGame());

    const res = await skip();

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: "account_owned" });
    expect(mocks.revokeParticipantSession).not.toHaveBeenCalled();
    expect(mocks.invalidateSession).not.toHaveBeenCalled();
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects while the game is still running", async () => {
    useTime(BASE);
    mocks.getSession.mockResolvedValue(makeSession());
    mocks.getCachedGameById.mockResolvedValue(makeGame());

    const res = await skip();

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "not_finished" });
    expect(mocks.revokeParticipantSession).not.toHaveBeenCalled();
    expect(mocks.invalidateSession).not.toHaveBeenCalled();
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("clears the cookie when the game is missing", async () => {
    useTime(BASE);
    mocks.getSession.mockResolvedValue(makeSession());
    mocks.getCachedGameById.mockResolvedValue(null);

    const res = await skip();

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.invalidateSession).toHaveBeenCalledWith("token_1");
    expect(res.headers["set-cookie"]).toContain("rp_play=;");
  });
});

