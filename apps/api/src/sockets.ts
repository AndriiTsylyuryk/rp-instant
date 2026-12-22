import type { FastifyInstance } from "fastify";
import type {} from "@fastify/cookie";
import { Server } from "socket.io";
import { isAllowedOrigin } from "./auth/guards.js";
import { PLAY_COOKIE } from "./auth/cookies.js";
import { getCachedGameByScreenToken } from "./game-cache.js";
import { resultsWindowOver } from "./game-lifecycle.js";
import {
  answer,
  attachPlayer,
  attachScreen,
  getLiveGame,
  setLiveIo,
  type LiveGame,
} from "./live-games.js";
import { logger } from "./logger.js";
import { getSession, invalidateSession } from "./session-cache.js";

/** Under /api, so the proxies in front (Caddy, Vite) pass it on like the rest of the API. */
export const SOCKET_PATH = "/api/socket.io";

const SCREEN_TOKEN = /^[A-Za-z0-9]{24}$/;

type SocketData = {
  live: LiveGame;
  /** Set for a player only. */
  participant?: { id: string; nickname: string };
  participantId?: string;
};

/** A refused connection: the client gets `connect_error` with this message and does not retry. */
function refusal(status: number, code: string): Error {
  return Object.assign(new Error(code), { data: { status } });
}

function readInt(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

/**
 * The game's realtime side. Who a socket is comes from what the server can check, never from
 * what the client says: the play cookie (a player) or the big screen's unguessable token.
 * A player may send `answer` and `time`, the screen only `time`; any other event is dropped,
 * having no handler.
 */
export function attachSockets(app: FastifyInstance): Server {
  const io = new Server(app.server, {
    path: SOCKET_PATH,
    serveClient: false,
    // Answers and clock pings only.
    maxHttpBufferSize: 10_000,
    // A socket opened from another site would carry the player's cookie. A browser names the site
    // on every cross-site request and websocket, but not on a same-site GET (Socket.IO's polling).
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      callback(null, origin === undefined || isAllowedOrigin(origin));
    },
  });

  // shortcut: no per-IP limit on new sockets (the HTTP routes have one); a bad token costs one
  // cached lookup. Add a limit here if scripts start opening sockets with made-up tokens.
  io.use(async (socket, next) => {
    try {
      const data = socket.data as SocketData;
      const screen: unknown = socket.handshake.auth?.screen;

      if (screen !== undefined) {
        const game =
          typeof screen === "string" && SCREEN_TOKEN.test(screen)
            ? await getCachedGameByScreenToken(screen)
            : null;
        const live = game ? await getLiveGame(game.id) : null;
        if (!live) return next(refusal(404, "not_found"));
        data.live = live;
        return next();
      }

      const token = app.parseCookie(socket.request.headers.cookie ?? "")[PLAY_COOKIE];
      const session = token ? await getSession(token) : null;
      if (!token || !session) return next(refusal(401, "no_session"));

      const live = await getLiveGame(session.gameId);
      if (!live) return next(refusal(404, "not_found"));
      if (resultsWindowOver(live.game, Date.now())) {
        invalidateSession(token);
        return next(refusal(401, "no_session"));
      }
      data.live = live;
      data.participant = { id: session.id, nickname: session.nickname };
      next();
    } catch (err) {
      logger.error({ err }, "socket handshake failed");
      next(refusal(503, "unavailable"));
    }
  });

  io.on("connection", (socket) => {
    const { live, participant } = socket.data as SocketData;

    // The client's clock sample: it sends its time and gets the server's back.
    socket.on("time", (_sentAt: unknown, ack: unknown) => {
      if (typeof ack === "function") ack(Date.now());
    });

    if (!participant) {
      attachScreen(live, socket);
      return;
    }

    socket.on("answer", (body: unknown, ack: unknown) => {
      if (typeof ack !== "function") return;
      const at = Date.now();
      const { index, option } = (body ?? {}) as Record<string, unknown>;
      const i = readInt(index);
      const o = readInt(option);
      const error =
        i === null || o === null ? "bad_request" : answer(live, participant.id, i, o, at);
      ack(error ? { error } : { ok: true });
    });
    attachPlayer(live, participant, socket);
  });

  setLiveIo(io);
  // Open sockets would keep the HTTP server from closing; io.close() would close it twice.
  app.addHook("preClose", (done) => {
    setLiveIo(null);
    io.disconnectSockets(true);
    io.engine.close();
    done();
  });
  return io;
}
