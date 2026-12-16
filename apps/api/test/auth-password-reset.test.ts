import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";

// routes/auth.ts pulls in the PocketBase client, which wants these at import; no request reaches it here.
vi.hoisted(() => {
  process.env.PB_SUPERUSER_EMAIL ??= "test@rp.local";
  process.env.PB_SUPERUSER_PASSWORD ??= "test-password";
});

const mocks = vi.hoisted(() => ({
  requestManagerPasswordReset: vi.fn(),
  confirmManagerPasswordReset: vi.fn(),
  destroyUserAuthSessions: vi.fn(),
}));

vi.mock("../src/repo/managers.js", () => ({
  requestManagerPasswordReset: mocks.requestManagerPasswordReset,
  confirmManagerPasswordReset: mocks.confirmManagerPasswordReset,
}));
vi.mock("../src/auth/session-store.js", () => ({
  destroyUserAuthSessions: mocks.destroyUserAuthSessions,
  createAuthSession: vi.fn(),
  destroyAuthSession: vi.fn(),
  getAuthSession: vi.fn(),
}));

import { resetRateLimits } from "../src/auth/rate-limit.js";
import { resetTokenUserId } from "../src/auth/reset-token.js";
import { registerErrorHandler } from "../src/errors.js";
import { authRoutes } from "../src/routes/auth.js";

const ORIGIN = "http://localhost:5173";
const WRITE = { origin: ORIGIN };
const MANAGER_ID = "manager00000001"; // a PocketBase id is 15 characters

/** What PocketBase signs: a JWT whose middle part holds the claims. The signature is not read by the API. */
const jwt = (claims: object) =>
  ["e30", Buffer.from(JSON.stringify(claims)).toString("base64url"), "signature"].join(".");
const TOKEN = jwt({ id: MANAGER_ID, type: "passwordReset", collectionId: "pbc_2468684168" });

let app: FastifyInstance;

beforeEach(async () => {
  vi.resetAllMocks();
  resetRateLimits();
  mocks.requestManagerPasswordReset.mockResolvedValue(undefined);
  mocks.confirmManagerPasswordReset.mockResolvedValue(true);

  app = Fastify();
  registerErrorHandler(app);
  await app.register(cookie);
  app.decorateRequest("auth", null);
  await app.register(authRoutes, { prefix: "/api" });
  await app.ready();
});

afterEach(async () => {
  await app.close();
});

describe("POST /auth/forgot-password", () => {
  const forgot = (payload: unknown, headers: Record<string, string> = WRITE) =>
    app.inject({ method: "POST", url: "/api/auth/forgot-password", headers, payload: payload as object });

  it("asks PocketBase to email the link to the lowercased address", async () => {
    const res = await forgot({ email: "Coach@Flora.EE" });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.requestManagerPasswordReset).toHaveBeenCalledWith("coach@flora.ee");
  });

  it("answers the same when the mail could not be sent, so nothing about the address leaks", async () => {
    mocks.requestManagerPasswordReset.mockRejectedValue(new Error("smtp down"));

    const res = await forgot({ email: "coach@flora.ee" });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it("rejects something that is not an email", async () => {
    expect((await forgot({ email: "not-an-email" })).statusCode).toBe(400);
    expect((await forgot({})).statusCode).toBe(400);
    expect(mocks.requestManagerPasswordReset).not.toHaveBeenCalled();
  });

  it("needs an allowed Origin", async () => {
    const res = await forgot({ email: "coach@flora.ee" }, {});

    expect(res.statusCode).toBe(403);
    expect(mocks.requestManagerPasswordReset).not.toHaveBeenCalled();
  });

  it("sends 3 links in 15 minutes to one address, however the case is written", async () => {
    const statuses = [];
    for (const email of ["coach@flora.ee", "COACH@flora.ee", "Coach@Flora.ee", "coach@flora.ee"]) {
      statuses.push((await forgot({ email })).statusCode);
    }

    expect(statuses).toEqual([200, 200, 200, 429]);
    expect(mocks.requestManagerPasswordReset).toHaveBeenCalledTimes(3);
  });
});

describe("POST /auth/reset-password", () => {
  const reset = (payload: unknown, headers: Record<string, string> = WRITE) =>
    app.inject({ method: "POST", url: "/api/auth/reset-password", headers, payload: payload as object });

  it("sets the new password with PocketBase and signs the manager out everywhere", async () => {
    const res = await reset({ token: TOKEN, password: "brand-new-password" });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    expect(mocks.confirmManagerPasswordReset).toHaveBeenCalledWith(TOKEN, "brand-new-password");
    expect(mocks.destroyUserAuthSessions).toHaveBeenCalledWith(MANAGER_ID);
  });

  it("refuses a link PocketBase does not accept and signs nobody out", async () => {
    mocks.confirmManagerPasswordReset.mockResolvedValue(false);

    const res = await reset({ token: TOKEN, password: "brand-new-password" });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: "invalid_reset_token" });
    expect(mocks.destroyUserAuthSessions).not.toHaveBeenCalled();
  });

  it("does not even ask PocketBase about something that is not a reset link", async () => {
    const other = jwt({ id: MANAGER_ID, type: "auth" });

    for (const token of ["x".repeat(40), other]) {
      const res = await reset({ token, password: "brand-new-password" });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: "invalid_reset_token" });
    }
    expect(mocks.confirmManagerPasswordReset).not.toHaveBeenCalled();
  });

  it("rejects a short password or a missing link before anything else", async () => {
    expect((await reset({ token: TOKEN, password: "short" })).statusCode).toBe(400);
    expect((await reset({ password: "brand-new-password" })).statusCode).toBe(400);
    expect((await reset({ token: "tiny", password: "brand-new-password" })).statusCode).toBe(400);
    expect(mocks.confirmManagerPasswordReset).not.toHaveBeenCalled();
  });

  it("needs an allowed Origin", async () => {
    const res = await reset({ token: TOKEN, password: "brand-new-password" }, {});

    expect(res.statusCode).toBe(403);
    expect(mocks.confirmManagerPasswordReset).not.toHaveBeenCalled();
  });
});

describe("resetTokenUserId", () => {
  it("reads the id of a password-reset token", () => {
    expect(resetTokenUserId(TOKEN)).toBe(MANAGER_ID);
  });

  it("refuses other kinds of token, ids of the wrong shape and garbage", () => {
    expect(resetTokenUserId(jwt({ id: MANAGER_ID, type: "auth" }))).toBeNull();
    expect(resetTokenUserId(jwt({ id: "SHORT", type: "passwordReset" }))).toBeNull();
    expect(resetTokenUserId(jwt({ id: { a: 1 }, type: "passwordReset" }))).toBeNull();
    expect(resetTokenUserId(jwt({ type: "passwordReset" }))).toBeNull();
    expect(resetTokenUserId("")).toBeNull();
    expect(resetTokenUserId("one-part-only")).toBeNull();
    expect(resetTokenUserId("a.%%%.c")).toBeNull();
  });
});
