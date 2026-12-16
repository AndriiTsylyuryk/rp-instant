import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const ORIGIN = process.env.WEB_ORIGIN?.split(",")[0]?.trim() || "http://localhost:5173";

/** The real login and club routes against a live PocketBase: Settings of the manager cabinet. */
describeLive("club settings over HTTP against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const FIRST = "first-password";
  const managerIds: string[] = [];
  let clubId = "";
  let app: FastifyInstance;

  /** A manager of the test club who signs in with `FIRST`. */
  async function makeManager(tag: string) {
    const address = `${tag}-${run}@rp.test`;
    const manager = await client.collection("managers").create({
      email: address,
      password: FIRST,
      passwordConfirm: FIRST,
      club: clubId,
      name: "Test Coach",
    });
    managerIds.push(manager.id);
    return { id: manager.id, email: address };
  }

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    clubId = (
      await client.collection("clubs").create({ name: `Club ${run}`, slug: `club-${run}` })
    ).id;

    const { registerErrorHandler } = await import("../../src/errors.js");
    const { authRoutes } = await import("../../src/routes/auth.js");
    const { adminRoutes } = await import("../../src/routes/admin.js");
    app = Fastify();
    registerErrorHandler(app);
    await app.register(cookie);
    app.decorateRequest("auth", null);
    await app.register(authRoutes, { prefix: "/api" });
    await app.register(adminRoutes, { prefix: "/api" });
    await app.ready();
  });

  afterAll(async () => {
    await app?.close();
    for (const id of managerIds) {
      const sessions = await client
        .collection("auth_sessions")
        .getFullList({ filter: client.filter("user_id = {:id}", { id }) })
        .catch(() => []);
      for (const row of sessions) {
        await client.collection("auth_sessions").delete(row.id).catch(() => {});
      }
      await client.collection("managers").delete(id).catch(() => {});
    }
    await client.collection("clubs").delete(clubId).catch(() => {});
  });

  const call = (
    method: "GET" | "POST" | "PUT" | "PATCH",
    path: string,
    options: { payload?: unknown; token?: string } = {},
  ) =>
    app.inject({
      method,
      url: `/api${path}`,
      payload: options.payload as Record<string, unknown> | undefined,
      headers: {
        origin: ORIGIN,
        ...(options.token ? { cookie: `rp_auth=${options.token}` } : {}),
      },
    });

  /** Signs in like a device does and returns the session cookie it was given. */
  async function login(address: string, pass: string) {
    const res = await call("POST", "/auth/login", {
      payload: { collection: "managers", email: address, password: pass },
    });
    return { status: res.statusCode, token: res.cookies.find((c) => c.name === "rp_auth")?.value ?? "" };
  }

  it("renames the club and sets its venue, sport and language in one save", async () => {
    const { email: address } = await makeManager("club");
    const { token } = await login(address, FIRST);

    const saved = await call("PATCH", "/admin/club", {
      token,
      payload: { name: `  Renamed   ${run} `, stadium: "New Arena", sport: "basketball", locale: "en" },
    });

    expect(saved.statusCode).toBe(200);
    expect(saved.json().club).toMatchObject({
      id: clubId,
      name: `Renamed ${run}`,
      stadium: "New Arena",
      sport: "basketball",
      locale: "en",
    });
    expect((await call("GET", "/admin/club", { token })).json().club).toEqual(saved.json().club);
    // The Settings form sends the whole club every time; a second save must not undo anything.
    const again = await call("PATCH", "/admin/club", { token, payload: { name: `Renamed ${run}`, locale: "et" } });
    expect(again.json().club).toMatchObject({ name: `Renamed ${run}`, stadium: "New Arena", locale: "et" });
  });
});
