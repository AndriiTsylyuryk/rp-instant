import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { joinGame, lookupGame } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { describeJoinError } from "../lib/errorMessages";

/**
 * Joins a game by its PIN, for /join and for the signed-in fan's "Your games": a fan with a
 * nickname goes straight into the game, anyone else picks a nickname first. A failed PIN
 * leaves its message in `error`.
 */
export function useJoinGame() {
  const { viewer, refresh } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const join = useCallback(
    async (value: string, replace = false) => {
      setBusy(true);
      setError(null);
      try {
        const pin = value.trim().toUpperCase();
        const game = await lookupGame(pin);

        if (viewer?.kind === "fan") {
          const nick = viewer.fan.nickname.trim();
          if (nick) {
            await joinGame(pin, nick);
            await refresh();
            navigate("/play", { replace: true });
            return;
          }
        }

        navigate("/join/name", {
          state: { code: pin, title: game.title },
          replace,
        });
      } catch (err) {
        setError(describeJoinError(err));
      } finally {
        setBusy(false);
      }
    },
    [navigate, viewer, refresh],
  );

  return { join, error, busy };
}
