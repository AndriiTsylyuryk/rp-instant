import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";
import Fastify, { type FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

const ORIGIN = process.env.WEB_ORIGIN?.split(",")[0]?.trim() || "http://localhost:5173";
const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:8026";
// docker-compose.test.yml gives PocketBase this as WEB_URL: the site its mails link to.
const WEB_URL = "http://web.test";

/** The real login, club and password routes against a live PocketBase and a mail catcher: Settings of the manager cabinet. */
describeLive("club settings and a manager's password over HTTP against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const FIRST = "first-password";
  const SECOND = "second-password";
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

  const viewerKind = async (token: string) => (await call("GET", "/me", { token })).json().viewer.kind;

  /** Waits for the newest mail to an address in the mail catcher; null when none comes in `ms`. */
  async function mailTo(address: string, ms = 10_000): Promise<{ subject: string; html: string } | null> {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      const found = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${address}`)}`);
      const { messages } = (await found.json()) as { messages?: Array<{ ID: string }> };
      if (messages?.length) {
        const message = (await (await fetch(`${MAILPIT}/api/v1/message/${messages[0].ID}`)).json()) as {
          Subject: string;
          HTML: string;
        };
        return { subject: message.Subject, html: message.HTML };
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    return null;
  }

  /** The reset token in the link of a mail. */
  const tokenIn = (html: string) => /\/admin\/reset-password\?token=([^"&\s<]+)/.exec(html)?.[1] ?? "";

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

  it("forgot password: the mail links to the web app, the link sets a new password once and signs every device out", async () => {
    const { email: address } = await makeManager("forgot");
    const phone = await login(address, FIRST);
    const laptop = await login(address, FIRST);

    const asked = await call("POST", "/auth/forgot-password", { payload: { email: address.toUpperCase() } });
    expect(asked.statusCode).toBe(200);
    expect(asked.json()).toEqual({ ok: true });

    const mail = await mailTo(address);
    expect(mail, "PocketBase sent no mail: is SMTP set up in the test PocketBase?").not.toBeNull();
    expect(mail!.subject).toMatch(/reset your .* password/i);
    expect(mail!.html).toContain(`${WEB_URL}/admin/reset-password?token=`);
    const token = tokenIn(mail!.html);
    expect(token.split(".")).toHaveLength(3);

    const reset = await call("POST", "/auth/reset-password", { payload: { token, password: SECOND } });
    expect(reset.statusCode).toBe(200);
    expect(reset.json()).toEqual({ ok: true });

    expect(await viewerKind(phone.token)).toBe("anonymous");
    expect(await viewerKind(laptop.token)).toBe("anonymous");
    expect((await login(address, FIRST)).status).toBe(401);
    expect((await login(address, SECOND)).status).toBe(200);

    // A link works once: the password it changed is part of what PocketBase signed.
    const again = await call("POST", "/auth/reset-password", { payload: { token, password: "third-password" } });
    expect(again.statusCode).toBe(400);
    expect(again.json()).toEqual({ error: "invalid_reset_token" });
    expect((await login(address, SECOND)).status).toBe(200);
  });

  it("forgot password: an unknown address gets the same answer and no mail; a made-up link is refused", async () => {
    const stranger = `nobody-${run}@rp.test`;

    const asked = await call("POST", "/auth/forgot-password", { payload: { email: stranger } });

    expect(asked.statusCode).toBe(200);
    expect(asked.json()).toEqual({ ok: true });
    expect(await mailTo(stranger, 2_000)).toBeNull();

    const forged = await call("POST", "/auth/reset-password", {
      payload: { token: "x".repeat(40), password: SECOND },
    });
    expect(forged.statusCode).toBe(400);
    expect(forged.json()).toEqual({ error: "invalid_reset_token" });
  });

  it("a signed-in manager gets the link at their own address, from Settings", async () => {
    const { email: address } = await makeManager("settings");
    const { token } = await login(address, FIRST);

    const asked = await call("POST", "/admin/password/reset-link", { token });

    expect(asked.statusCode).toBe(200);
    expect(asked.json()).toEqual({ ok: true });
    const mail = await mailTo(address);
    expect(mail, "PocketBase sent no mail").not.toBeNull();
    expect(tokenIn(mail!.html).split(".")).toHaveLength(3);
  });
});
