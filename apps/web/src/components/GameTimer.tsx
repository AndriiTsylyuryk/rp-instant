import { useEffect, useState } from "react";
import { CountdownCircleTimer } from "react-countdown-circle-timer";
import { pad2 } from "../lib/format";

type Props = {
  /** Server time when the countdown ends (state.nextBoundaryAt). */
  targetAt: number;
  /** Server time of the response (state.serverNow). */
  serverNow: number;
  /** Full phase length in seconds (for the share of the ring). */
  totalSeconds: number;
  size?: number;
  /** Digits as m:ss, or h:mm:ss from an hour (lobby), instead of seconds (question). */
  clock?: boolean;
  /** The color turns from green to red at the end (question). */
  urgency?: boolean;
  /** Ring width; 0 leaves only the digits. */
  strokeWidth?: number;
  /** Ring color before the urgency colors. */
  color?: Hex;
};

type Hex = `#${string}`;
const CALM: Hex = "#2e7d32";
const URGENCY: [Hex, Hex, Hex] = ["#f9a825", "#c62828", "#c62828"];

/** m:ss or h:mm:ss, with each colon in its own element so a page can space it. */
function Clock({ seconds }: { seconds: number }) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const colon = <span className="game-timer-colon">:</span>;
  return (
    <>
      {hours > 0 ? (
        <>
          {hours}
          {colon}
          {pad2(minutes)}
        </>
      ) : (
        minutes
      )}
      {colon}
      {pad2(seconds % 60)}
    </>
  );
}

/**
 * The single ring timer of the game (lobby, question, big screen).
 *
 * The library counts on its own clock, so the remaining time is computed from server
 * times once on mount: the countdown does not depend on the client clock,
 * and a late join gets the right share of the ring. Polling does not restart the timer.
 * To restart it for a new phase or question, change `key` in the caller.
 */
export function GameTimer({
  targetAt,
  serverNow,
  totalSeconds,
  size = 120,
  clock = false,
  urgency = false,
  strokeWidth = Math.max(6, Math.round(size / 12)),
  color = CALM,
}: Props) {
  const [{ left, duration, startedAt }] = useState(() => {
    const left = Math.max(0, (targetAt - serverNow) / 1000);
    // If the start was moved further than the lobby lasted, the ring stays full.
    const total = Math.max(totalSeconds, left);
    return { left, duration: total, startedAt: Date.now() };
  });
  const [{ initial, epoch }, setTimer] = useState({ initial: left, epoch: 0 });

  // The library counts with requestAnimationFrame, which freezes in a background tab
  // or on a locked phone. On return, restart it with the time that really passed.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      setTimer((t) => ({
        initial: Math.max(0, left - (Date.now() - startedAt) / 1000),
        epoch: t.epoch + 1,
      }));
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [left, startedAt]);

  return (
    <div className="game-timer">
      <CountdownCircleTimer
        key={epoch}
        isPlaying
        duration={duration}
        initialRemainingTime={initial}
        {...(urgency
          ? {
              colors: [color, ...URGENCY] as [Hex, Hex, Hex, Hex],
              colorsTime: [duration, duration * 0.6, duration * 0.3, 0] as [
                number,
                number,
                number,
                number,
              ],
            }
          : { colors: color })}
        size={size}
        strokeWidth={strokeWidth}
      >
        {({ remainingTime }) => (
          <span
            className="game-timer-text"
            data-long={(clock && remainingTime >= 600) || undefined}
            data-hours={(clock && remainingTime >= 3600) || undefined}
          >
            {clock ? <Clock seconds={remainingTime} /> : remainingTime}
          </span>
        )}
      </CountdownCircleTimer>
    </div>
  );
}
