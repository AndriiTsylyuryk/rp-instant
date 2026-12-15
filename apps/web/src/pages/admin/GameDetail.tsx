import { useCallback, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { Alert, Button } from "@mui/material";
import { Play } from "lucide-react";
import { COUNTDOWN_MS, hasCountdownStarted } from "@rp/shared";
import { endGame, getGame, setAttendance, startGameNow } from "../../api/admin";
import type { AdminGame, AdminQuestion, GameStats } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { formatTime } from "../../lib/datetime";
import { dayParts, formatPoints, gameName, pad2 } from "../../lib/format";
import Engagement from "./Engagement";
import {
  Board,
  Caption,
  Clock,
  Colon,
  Controls,
  Digits,
  Extras,
  Eyebrow,
  Figure,
  Figures,
  Head,
  Hint,
  NoScore,
  Note,
  Page,
  Results,
  Slot,
  Stage,
  StartButton,
  TextAction,
  Title,
  Winner,
} from "./GameDetail.styles";

const POLL_MS = 5000;
const TOP_SHOWN = 5;
const START_CONFIRM =
  "Start the 3-minute countdown now? Players and the big screen will see it.";
const START_EARLY_CONFIRM =
  "Start the game early? It will begin in about 35 seconds, so all players have time to see it.";

/** The DB status switches lazily, so show what players actually see. */
function effectiveStatus(game: AdminGame, now: number): AdminGame["status"] {
  if (
    game.status === "lobby" &&
    game.startsAt !== null &&
    game.startsAt <= now
  ) {
    return "live";
  }
  return game.status;
}

type StageContent = {
  digits: string;
  caption: string;
  hint?: string;
  /** The way to start the game now; absent once it is live. `main`: the big gradient button. */
  start?: { label: string; confirm: string; main: boolean };
};

/** What the card says before the game, while the countdown runs, and while it is live. */
function stageOf(game: AdminGame, live: boolean, now: number): StageContent {
  if (live) return { digits: "Live", caption: "the quiz is on" };
  if (game.startsAt === null) {
    return {
      digits: `${COUNTDOWN_MS / 60_000}:00`,
      caption: "countdown, once you press start",
      hint: "The big screen shows the game info. Press start when the players leave the pitch and the 3-minute countdown with the QR code and PIN begins within 35 seconds.",
      start: { label: "Start the countdown", confirm: START_CONFIRM, main: true },
    };
  }
  if (!hasCountdownStarted(game.startsAt, now)) {
    const at = formatTime(game.startsAt - COUNTDOWN_MS);
    return {
      digits: at,
      caption: "countdown starts automatically",
      hint: `The big screen shows the game info until then. At ${at} the 3-minute countdown with the QR code and PIN starts on its own.`,
      start: { label: "Start the countdown", confirm: START_CONFIRM, main: false },
    };
  }
  return {
    digits: formatTime(game.startsAt),
    caption: "the quiz begins",
    hint: "The 3-minute countdown with the QR code and PIN is on the big screen.",
    start: { label: "Start now", confirm: START_EARLY_CONFIRM, main: false },
  };
}

/** "20:45": the colon, with the digit before it, is spaced wider than the rest, as drawn. */
function ClockText({ text }: { text: string }) {
  const colon = text.indexOf(":");
  if (colon < 1) return <>{text}</>;
  return (
    <>
      {text.slice(0, colon - 1)}
      <Colon>{text.slice(colon - 1, colon + 1)}</Colon>
      {text.slice(colon + 1)}
    </>
  );
}

/**
 * Game page, opened from the Games screen: start the countdown (or start sooner), end the game,
 * open the big screen, and the top players of an ended game. Refreshes every 5 s while the
 * game is open or running.
 */
export default function GameDetail() {
  const { id = "" } = useParams();
  const [data, setData] = useState<{
    game: AdminGame;
    questions: AdminQuestion[];
    stats: GameStats | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Taken on each load (every 5 s while open), so render stays pure.
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      setData(await getGame(id));
      setNow(Date.now());
      setError(null);
    } catch (err) {
      setError(describeAdminError(err));
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const status = data?.game.status;
  useEffect(() => {
    if (status !== "lobby" && status !== "live") return;
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [status, load]);

  async function act(action: () => Promise<void>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError(null);
    try {
      await action();
      await load();
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <Page>
        {error ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void load()}>
                Try again
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <Note role="status">Loading game…</Note>
        )}
      </Page>
    );
  }

  const { game, questions, stats } = data;
  // A draft has nothing to run yet: it goes on where the manager left off.
  if (game.status === "draft") {
    return <Navigate to={`/admin/games/${game.id}/edit?step=2`} replace />;
  }

  const live = effectiveStatus(game, now) === "live";
  const stage =
    game.status === "ended" || game.status === "cancelled"
      ? null
      : stageOf(game, live, now);
  const { weekday, day, month } = dayParts(game.date);
  const today = new Date(game.date).toDateString() === new Date(now).toDateString();
  const screenUrl = `${window.location.origin}/screen/${game.screenToken}`;
  const ended = game.status === "ended";
  const date = `${weekday} ${day} ${month}`;
  // An ended game is "Quiz finished." under its date and name; the others are named by the game.
  const eyebrow = ended ? `${date} · ${gameName(game)}` : today ? "Tonight" : date;

  return (
    <Page data-done={ended || undefined}>
      <Head>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title>{ended ? "Quiz finished." : `${gameName(game)}.`}</Title>
      </Head>

      {error && <Alert severity="error">{error}</Alert>}

      {stage && (
        <Stage>
          <Clock>
            <Digits>
              <ClockText text={stage.digits} />
            </Digits>
            <Caption>{stage.caption}</Caption>
          </Clock>
          {stage.hint && <Hint>{stage.hint}</Hint>}
          <Controls>
            {stage.start && (
              <StartButton
                variant={stage.start.main ? "contained" : "outlined"}
                disabled={busy}
                onClick={() => {
                  const { confirm } = stage.start!;
                  void act(() => startGameNow(game.id), confirm);
                }}
              >
                <Play size="1em" fill="currentColor" strokeWidth={0} aria-hidden />
                {stage.start.label}
              </StartButton>
            )}
            <Extras>
              <TextAction
                color="error"
                disabled={busy}
                onClick={() =>
                  void act(
                    () => endGame(game.id),
                    "End the game now? Players will see the final results.",
                  )
                }
              >
                End game
              </TextAction>
              <TextAction component="a" href={screenUrl} target="_blank" rel="noopener">
                Open big screen
              </TextAction>
            </Extras>
          </Controls>
        </Stage>
      )}

      {game.status === "cancelled" && <Note>This game was cancelled.</Note>}

      {ended && (
        <>
          {stats && (
            <Figures>
              <Figure>
                <dt>Played</dt>
                <dd>{stats.played}</dd>
              </Figure>
              <Figure>
                <dt>New sign-ups</dt>
                <dd>{stats.newSignups}</dd>
              </Figure>
              <Figure>
                <dt>Returning fans</dt>
                <dd>{stats.returningFans}</dd>
              </Figure>
              <Figure>
                <dt>Anonymous</dt>
                <dd>{stats.anonymous}</dd>
              </Figure>
              <Figure>
                <dt>Avg right</dt>
                <dd>
                  {stats.played > 0 ? (stats.correctAnswers / stats.played).toFixed(1) : "–"} /{" "}
                  {questions.length}
                </dd>
              </Figure>
            </Figures>
          )}
          <Results>
            {game.finalTop && game.finalTop.length > 0 ? (
              <>
                <Winner>
                  <Eyebrow>Winner</Eyebrow>
                  <strong>{game.finalTop[0].nickname}</strong>
                  <p>
                    {formatPoints(game.finalTop[0].score)} points
                    {stats?.winnerCorrect != null &&
                      ` · ${stats.winnerCorrect} of ${questions.length} right`}
                  </p>
                </Winner>
                <Board aria-label="Top players">
                  {game.finalTop.slice(0, TOP_SHOWN).map((row) => (
                    <li key={row.rank}>
                      <span>{pad2(row.rank)}</span>
                      <strong>{row.nickname}</strong>
                      <b>{formatPoints(row.score)}</b>
                    </li>
                  ))}
                </Board>
              </>
            ) : (
              <NoScore>No players scored in this game.</NoScore>
            )}
            {stats && (
              <Slot>
                <Engagement
                  played={stats.played}
                  attendance={game.attendance}
                  onSave={(attendance) => void act(() => setAttendance(game.id, attendance))}
                />
              </Slot>
            )}
          </Results>
        </>
      )}
    </Page>
  );
}
