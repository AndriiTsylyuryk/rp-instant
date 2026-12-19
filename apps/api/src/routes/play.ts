import type { FastifyInstance } from "fastify";
import type {} from "@fastify/cookie";
import { hasCountdownStarted } from "@rp/shared";
import {
  createParticipant,
  getParticipantByToken,
  linkParticipantToFan,
  revokeParticipantSession,
} from "../repo/participants.js";
import { getCachedGameByCode, getCachedGameById } from "../game-cache.js";
import { getSession, invalidateSession, putSession } from "../session-cache.js";
import { computeState, type StateSlice } from "../state.js";
import { addLivePlayer } from "../live-games.js";
import { AUTH_COOKIE, COOKIE_SECURE, PLAY_COOKIE } from "../auth/cookies.js";
import { getAuthSession } from "../auth/session-store.js";
import { rateLimit } from "../auth/rate-limit.js";
import { logger } from "../logger.js";

const JOIN_COOKIE_MAX_AGE_S = 60 * 60 * 24;

function playCookieOptions(maxAgeSeconds: number) {
  return {
    path: "/api",
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: "lax",
    maxAge: maxAgeSeconds,
  } as const;
}

const PIN_FORMAT = /^[0-9]{6}$/;


const lookupByIp = rateLimit({ name: "lookup-ip", max: 600, windowMs: 60_000 });
const joinByIp = rateLimit({ name: "join-ip", max: 3000, windowMs: 60_000 });

const NICK_MIN = 5;
const NICK_MAX = 20;

function isGameOver(phase: StateSlice["phase"]): boolean {
  return typeof phase === "string" ? phase === "ended" : phase.type === "final";
}

function readCode(value: unknown): string {
  return typeof value === "string" ? value.trim().toLocaleUpperCase() : "";
}

export async function playRoutes(app: FastifyInstance) {
  app.get("/game/lookup", { preHandler: lookupByIp }, async (req, reply) => {
    reply.header("Cache-Control", "no-store");

    const code = readCode((req.query as Record<string, unknown>).code);
    if (!PIN_FORMAT.test(code)) {
      return reply.code(404).send({ error: "not_found" });
    }

    const game = await getCachedGameByCode(code);
    if (!game || game.status === "draft") {
      return reply.code(404).send({ error: "not_found" });
    }
    if (game.status === "ended" || game.status === "cancelled") {
      return reply.code(410).send({ error: "game_ended" });
    }
    if (game.joiningLocked) {
      return reply.code(403).send({ error: "joining_locked" });
    }
    if (game.status === "lobby" && !hasCountdownStarted(game.startsAt, Date.now())) {
      return reply.code(403).send({ error: "not_open_yet" });
    }

    return { title: game.title, sponsor: game.sponsor };
  });

  app.post("/join", { preHandler: joinByIp }, async (req, reply) => {
    reply.header("Cache-Control", "no-store");

    const body = (req.body ?? {}) as Record<string, unknown>;
    const code = readCode(body.code);
    const nickname =
      typeof body.nickname === "string"
        ? body.nickname.trim().replace(/\s+/g, " ")
        : "";

    if (nickname.length < NICK_MIN || nickname.length > NICK_MAX) {
      return reply.code(400).send({ error: "bad_nickname" });
    }
    if (!PIN_FORMAT.test(code)) {
      return reply.code(404).send({ error: "not_found" });
    }

    const game = await getCachedGameByCode(code);
    if (!game || game.status === "draft") {
      return reply.code(404).send({ error: "not_found" });
    }
    if (game.status === "ended" || game.status === "cancelled") {
      return reply.code(410).send({ error: "game_ended" });
    }
    if (game.joiningLocked) {
      return reply.code(403).send({ error: "joining_locked" });
    }
    if (game.status === "lobby" && !hasCountdownStarted(game.startsAt, Date.now())) {
      return reply.code(403).send({ error: "not_open_yet" });
    }

    const authToken = req.cookies[AUTH_COOKIE];
    const auth = authToken ? await getAuthSession(authToken) : null;
    const fanId = auth?.role === "fan" ? auth.userId : null;

    const existingToken = req.cookies[PLAY_COOKIE];
    if (existingToken) {
      const existing = await getParticipantByToken(existingToken);
      if (existing && existing.gameId === game.id) {
        if (fanId && existing.fanId === null) {
          await linkParticipantToFan(existing.id, fanId);
          invalidateSession(existingToken);
        }
        return {
          me: {
            id: existing.id,
            nickname: existing.nickname,
            score: existing.score,
          },
        };
      }
    }

    const result = fanId
      ? await createParticipant(game.id, nickname, fanId)
      : await createParticipant(game.id, nickname);
    if (!result.ok) {
      return reply.code(409).send({ error: result.reason });
    }

    putSession(result.sessionToken, {
      id: result.participant.id,
      gameId: game.id,
      nickname: result.participant.nickname,
      fanId,
    });
    void addLivePlayer(game.id, result.participant).catch((err) =>
      logger.error({ err, gameId: game.id }, "adding a player to the game failed"),
    );

    reply.setCookie(
      PLAY_COOKIE,
      result.sessionToken,
      playCookieOptions(JOIN_COOKIE_MAX_AGE_S),
    );

    return {
      me: {
        id: result.participant.id,
        nickname: result.participant.nickname,
        score: 0,
      },
    };
  });

  app.post("/play/skip-login", async (req, reply) => {
    reply.header("Cache-Control", "no-store");

    const token = req.cookies[PLAY_COOKIE];
    if (!token) {
      return { ok: true };
    }

    const me = await getSession(token);
    if (!me) {
      invalidateSession(token);
      reply.clearCookie(PLAY_COOKIE, { path: "/api" });
      return { ok: true };
    }
    if (me.fanId !== null) {
      return reply.code(403).send({ error: "account_owned" });
    }

    const game = await getCachedGameById(me.gameId);
    if (!game) {
      invalidateSession(token);
      reply.clearCookie(PLAY_COOKIE, { path: "/api" });
      return { ok: true };
    }

    const { phase } = computeState(game, Date.now());
    if (!isGameOver(phase)) {
      return reply.code(409).send({ error: "not_finished" });
    }

    await revokeParticipantSession(me.id);
    invalidateSession(token);
    reply.clearCookie(PLAY_COOKIE, { path: "/api" });
    return { ok: true };
  });
}
