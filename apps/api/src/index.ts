import Fastify from "fastify";
import cookie from "@fastify/cookie";
import { registerErrorHandler } from "./errors.js";
import { playRoutes } from "./routes/play.js";
import { authRoutes } from "./routes/auth.js";
import { accountRoutes } from "./routes/account.js";
import { adminRoutes } from "./routes/admin.js";
import { startAuthSessionSweep } from "./auth/session-store.js";
import { startCacheSweep } from "./cache-sweep.js";
import { logger } from "./logger.js";

const PROXY_HOPS = Number(process.env.TRUST_PROXY_HOPS ?? 1);

const app = Fastify({
  loggerInstance: logger,
  // Two log lines per request cost real CPU at ~2000 polling players; errors are still logged.
  disableRequestLogging: process.env.NODE_ENV === "production",
  trustProxy: (_addr, hop) => hop < PROXY_HOPS,
});

registerErrorHandler(app);
await app.register(cookie);

app.decorateRequest("auth", null);
await app.register(playRoutes, { prefix: "/api" });
await app.register(authRoutes, { prefix: "/api" });
await app.register(accountRoutes, { prefix: "/api" });
await app.register(adminRoutes, { prefix: "/api" });
startAuthSessionSweep();
startCacheSweep();

app.get("/api/health", async () => ({ ok: true }));

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
