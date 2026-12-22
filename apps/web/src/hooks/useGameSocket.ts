import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { COUNTDOWN_MS, ServerClock, type Schedule } from "@rp/shared";
import type { PublicState } from "../api/game";
import { ApiError } from "../api/http";

/** Where the API serves Socket.IO (apps/api/src/sockets.ts). */
const SOCKET_PATH = "/api/socket.io";
/** The clock is sampled on connect and then this often. */
const CLOCK_EVERY_MS = 30_000;
const ACK_TIMEOUT_MS = 5000;
/** The server refused for now (its database was away): ask again after this. */
const REFUSED_RETRY_MS = 3000;
/** Timers end a little late rather than early. */
const SAFETY_MS = 100;

/** Refusals that will not change by asking again: no session, no such game. */
const FATAL = new Set([401, 404]);

/**
 * The game as its socket pushes it: the whole state on every change, and for a player its own
 * score and place after each round. `screen`: the big screen's token; a player is known by its
 * cookie. Socket.IO reconnects by itself, and the server sends the state again on each connect.
 */
export function useGameSocket<S extends PublicState>(
  screen: string | null,
  /** A server time to re-render at (the big screen's steps): they have no message of their own. */
  wakeAt?: (state: S, schedule: Schedule | null) => number | null,
): {
  state: S | null;
  error: ApiError | null;
  answer: (index: number, option: number) => Promise<void>;
} {
  const [clock] = useState(() => new ServerClock());
  const [raw, setRaw] = useState<Partial<S> | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [now, setNow] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  const estimate = useCallback(() => clock.now() - SAFETY_MS, [clock]);

  useEffect(() => {
    const socket = io({
      path: SOCKET_PATH,
      auth: screen === null ? {} : { screen },
      // Straight to a websocket (one request, not the polling handshake); polling only if it fails.
      transports: ["websocket", "polling"],
      tryAllTransports: true,
    });
    socketRef.current = socket;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const merge = (patch: Partial<S>) => setRaw((prev) => ({ ...prev, ...patch }));
    const syncClock = () => {
      const sentAt = Date.now();
      socket.timeout(ACK_TIMEOUT_MS).emit("time", sentAt, (err: unknown, serverNow: number) => {
        if (err) return;
        clock.addSample(serverNow, sentAt, Date.now());
        setNow(estimate());
      });
    };

    socket.on("connect", syncClock);
    socket.on("state", (state: S) => {
      setError(null);
      merge(state);
      setNow(estimate());
    });
    socket.on("me", (me: Partial<S>) => merge(me));
    socket.on("players", (players: number) => merge({ players } as Partial<S>));
    socket.on("connect_error", (err: Error & { data?: { status?: number } }) => {
      // A refusal from the server: Socket.IO does not retry it. A network error it retries itself.
      const status = err.data?.status;
      if (status === undefined) return;
      if (FATAL.has(status)) {
        setError(new ApiError(status, err.message));
      } else {
        retry = setTimeout(() => socket.connect(), REFUSED_RETRY_MS);
      }
    });
    // The server closes a game's sockets when it forgets the game; asking again says why.
    socket.on("disconnect", (reason) => {
      if (reason === "io server disconnect") socket.connect();
    });

    const timer = setInterval(() => {
      if (socket.connected) syncClock();
    }, CLOCK_EVERY_MS);

    return () => {
      clearInterval(timer);
      clearTimeout(retry);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [screen, clock, estimate]);

  const answer = useCallback(async (index: number, option: number) => {
    const socket = socketRef.current;
    if (!socket?.connected) throw new ApiError(0, "network");

    let result: { ok?: true; error?: string };
    try {
      result = await socket
        .timeout(ACK_TIMEOUT_MS)
        .emitWithAck("answer", { index, option });
    } catch {
      throw new ApiError(0, "network");
    }
    if (result.error) throw new ApiError(409, result.error);
  }, []);

  const state = useMemo(
    () =>
      raw?.phase === undefined
        ? null
        : ({ ...raw, serverNow: now || raw.serverNow } as S),
    [raw, now],
  );

  // Re-render when the big screen's step ends: the server says nothing then.
  const wake = state && wakeAt ? wakeAt(state, state.game.schedule) : null;
  useEffect(() => {
    if (wake === null) return;
    const timer = setTimeout(
      () => setNow(estimate()),
      Math.max(0, wake - estimate()) + 1,
    );
    return () => clearTimeout(timer);
  }, [wake, now, estimate]);

  // ...and when the countdown begins: the big screen swaps the game info for the PIN and QR.
  const countdownAt =
    state &&
    typeof state.phase !== "string" &&
    state.phase.type === "lobby" &&
    state.game.startsAt !== null
      ? state.game.startsAt - COUNTDOWN_MS
      : null;
  useEffect(() => {
    if (countdownAt === null) return;
    const left = countdownAt - estimate();
    if (left < 0) return;
    const timer = setTimeout(() => setNow(estimate()), left + 1);
    return () => clearTimeout(timer);
  }, [countdownAt, estimate]);

  return { state, error, answer };
}
