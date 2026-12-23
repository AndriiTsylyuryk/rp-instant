import { useCallback, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { Alert, Button } from "@mui/material";
import { Play } from "lucide-react";
import { isStarting, START_DELAY_MS } from "@rp/shared";
import { endGame, getGame, setAttendance, startGameNow } from "../../api/admin";
import type { AdminGame, AdminQuestion, GameStats } from "../../api/admin";
import { useT, type Strings } from "../../i18n";
import { describeAdminError } from "../../lib/adminErrors";
import { formatTime } from "../../lib/datetime";
import { dayLabel, formatDecimal, formatPoints, gameName, pad2 } from "../../lib/format";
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
const START_SECONDS = START_DELAY_MS / 1000;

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

/** What the card says before the game, in its last seconds, and while it is live. */
function stageOf(game: AdminGame, live: boolean, now: number, admin: Strings["admin"]): StageContent {
  const t = admin.detail;
  const confirm = admin.startConfirm(START_SECONDS);
  if (live) return { digits: t.live, caption: t.quizOn };
  if (game.startsAt === null) {
    return {
      digits: `${game.code.slice(0, 3)} ${game.code.slice(3)}`,
      caption: t.pinOnScreen,
      hint: t.manualHint(START_SECONDS),
      start: { label: t.startTheGame, confirm, main: true },
    };
  }
  if (!isStarting(game.startsAt, now)) {
    const at = formatTime(game.startsAt);
    return {
      digits: at,
      caption: t.startsAutomatically,
      hint: t.scheduledHint(at),
      start: { label: t.startNow, confirm, main: false },
    };
  }
  return {
    digits: formatTime(game.startsAt),
    caption: t.quizBegins,
    hint: t.lastSeconds,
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
 * Game page, opened from the Games screen: start the game (or start a scheduled one sooner), end it,
 * open the big screen, and the top players of an ended game. Refreshes every 5 s while the
 * game is open or running.
 */
export default function GameDetail() {
  const { id = "" } = useParams();
  const tt = useT();
  const { admin } = tt;
  const t = admin.detail;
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
                {admin.tryAgain}
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <Note role="status">{t.loading}</Note>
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
      : stageOf(game, live, now, admin);
  const today = new Date(game.date).toDateString() === new Date(now).toDateString();
  const screenUrl = `${window.location.origin}/screen/${game.screenToken}`;
  const ended = game.status === "ended";
  const date = dayLabel(game.date, true);
  // An ended game is "Quiz finished." under its date and name; the others are named by the game.
  const eyebrow = ended ? `${date} · ${gameName(game)}` : today ? t.tonight : date;

  return (
    <Page data-done={ended || undefined}>
      <Head>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title>{ended ? t.finished : `${gameName(game)}.`}</Title>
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
                  void act(() => endGame(game.id), t.endConfirm)
                }
              >
                {t.endGame}
              </TextAction>
              <TextAction component="a" href={screenUrl} target="_blank" rel="noopener">
                {admin.openBigScreen}
              </TextAction>
            </Extras>
          </Controls>
        </Stage>
      )}

      {game.status === "cancelled" && <Note>{t.cancelled}</Note>}

      {ended && (
        <>
          {stats && (
            <Figures>
              <Figure>
                <dt>{t.played}</dt>
                <dd>{stats.played}</dd>
              </Figure>
              <Figure>
                <dt>{t.newSignups}</dt>
                <dd>{stats.newSignups}</dd>
              </Figure>
              <Figure>
                <dt>{t.returning}</dt>
                <dd>{stats.returningFans}</dd>
              </Figure>
              <Figure>
                <dt>{t.anonymous}</dt>
                <dd>{stats.anonymous}</dd>
              </Figure>
              <Figure>
                <dt>{t.avgRight}</dt>
                <dd>
                  {stats.played > 0 ? formatDecimal(stats.correctAnswers / stats.played) : "–"} /{" "}
                  {questions.length}
                </dd>
              </Figure>
            </Figures>
          )}
          <Results>
            {game.finalTop && game.finalTop.length > 0 ? (
              <>
                <Winner>
                  <Eyebrow>{tt.winner}</Eyebrow>
                  <strong>{game.finalTop[0].nickname}</strong>
                  <p>
                    {tt.points(formatPoints(game.finalTop[0].score))}
                    {stats?.winnerCorrect != null && t.winnerRight(stats.winnerCorrect, questions.length)}
                  </p>
                </Winner>
                <Board aria-label={t.topPlayers}>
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
              <NoScore>{t.noScores}</NoScore>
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
