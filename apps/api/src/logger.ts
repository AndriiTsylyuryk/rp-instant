import type { FastifyBaseLogger } from "fastify";
import pino from "pino";

export const logger: FastifyBaseLogger = pino({
  level: process.env.NODE_ENV === "test" ? "silent" : "info",
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url?.split("?")[0],
      remoteAddress: req.ip,
    }),
  },
});
