import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { COUNTDOWN_MS, hasCountdownStarted } from "@rp/shared";
import { deleteGame, endGame, getGame, startGameNow } from "../../api/admin";
import type { AdminGame, AdminQuestion, GameStats } from "../../api/admin";
import { StatusBadge } from "../../components/StatusBadge";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDateTime } from "../../lib/datetime";
import { formatDay } from "../../lib/format";

const POLL_MS = 5000;
const TOP_SHOWN = 5;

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

/**
 * Game page: PIN and big screen, early start and end,
 * and the top players of an ended game. Refreshes every 5 s while the game is open or running.
 */
export default function GameDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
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
    return error ? <p role="alert">{error}</p> : <p>Loading…</p>;
  }

  async function remove(gameId: string) {
    if (
      !window.confirm(
        "Delete this game? It is removed with its questions and the PIN stops working. This cannot be undone.",
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deleteGame(gameId);
      navigate("/admin/games");
    } catch (err) {
      setError(describeAdminError(err));
      setBusy(false);
    }
  }

  const { game, questions, stats } = data;
  const shown = effectiveStatus(game, now);
  const published = game.code !== "";
  const screenUrl = `${window.location.origin}/screen/${game.screenToken}`;
  const notStarted = game.startsAt === null || game.startsAt > now;
  const countdownRunning = hasCountdownStarted(game.startsAt, now);
  // Same rule as the server: editable and deletable until the countdown begins.
  const editable =
    game.status === "draft" || (game.status === "lobby" && !countdownRunning);

  return (
    <div>
      <div className="page-head">
        <h1>{game.title}</h1>
        <StatusBadge status={shown} />
      </div>
      <p className="muted">
        {game.homeTeam} vs {game.opponent} ·{" "}
        {game.startsAt === null
          ? `Starts manually · ${formatDay(game.date)}`
          : `Countdown starts ${formatDateTime(game.startsAt - COUNTDOWN_MS)}`}
      </p>

      {error && <p role="alert">{error}</p>}

      {game.status === "draft" && (
        <div className="modal-actions">
          <Link className="btn primary" to={`/admin/games/${game.id}/edit?step=2`}>
            Continue setup
          </Link>
        </div>
      )}

      {editable && (
        <div className="modal-actions">
          {game.status === "lobby" && (
            <Link className="btn" to={`/admin/games/${game.id}/edit`}>
              Edit game
            </Link>
          )}
          <button
            className="btn danger"
            disabled={busy}
            onClick={() => void remove(game.id)}
          >
            Delete game
          </button>
        </div>
      )}

      {published && game.status !== "ended" && game.status !== "cancelled" && (
        <section>
          <p>Players join with this PIN:</p>
          <div className="pin">{game.code}</div>
          <p className="muted">
            {window.location.origin}/join?code={game.code}
          </p>

          <div className="modal-actions">
            <button
              className="btn primary"
              onClick={() => window.open(screenUrl, "_blank", "noopener")}
            >
              Open big screen
            </button>
            {game.status === "lobby" && notStarted && (
              <button
                className="btn"
                disabled={busy}
                onClick={() =>
                  void act(
                    () => startGameNow(game.id),
                    countdownRunning
                      ? "Start the game early? It will begin in about 35 seconds, so all players have time to see it."
                      : "Start the 3-minute countdown now? Players and the big screen will see it.",
                  )
                }
              >
                {countdownRunning ? "Start now" : "Start countdown"}
              </button>
            )}
            <button
              className="btn danger"
              disabled={busy}
              onClick={() =>
                void act(
                  () => endGame(game.id),
                  "End the game now? Players will see the final results.",
                )
              }
            >
              End game
            </button>
          </div>
        </section>
      )}

      {game.status === "ended" && (
        <section>
          <h2>Quiz finished.</h2>
          {stats && (
            <div className="stats">
              <div className="stat">
                <span className="muted">Played</span>
                <strong>{stats.played}</strong>
              </div>
              <div className="stat">
                <span className="muted">New sign-ups</span>
                <strong>{stats.newSignups}</strong>
              </div>
              <div className="stat">
                <span className="muted">Returning fans</span>
                <strong>{stats.returningFans}</strong>
              </div>
              <div className="stat">
                <span className="muted">Anonymous</span>
                <strong>{stats.anonymous}</strong>
              </div>
              <div className="stat">
                <span className="muted">Avg right</span>
                <strong>
                  {stats.played > 0
                    ? (stats.correctAnswers / stats.played).toFixed(1)
                    : "–"}{" "}
                  / {questions.length}
                </strong>
              </div>
            </div>
          )}
          {game.finalTop && game.finalTop.length > 0 ? (
            <>
              <div className="stat">
                <span className="muted">Winner</span>
                <strong>{game.finalTop[0].nickname}</strong>
                <span className="muted">
                  {game.finalTop[0].score} points
                  {stats?.winnerCorrect != null &&
                    ` · ${stats.winnerCorrect} of ${questions.length} right`}
                </span>
              </div>
              <table className="table">
                <tbody>
                  {game.finalTop.slice(0, TOP_SHOWN).map((row) => (
                    <tr key={row.rank}>
                      <td>{row.rank}</td>
                      <td>{row.nickname}</td>
                      <td>{row.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p>No players scored in this game.</p>
          )}
        </section>
      )}

      {game.status !== "ended" && (
        <section>
          <h2>Questions ({questions.length})</h2>
          <ol className="question-list">
            {questions.map((q) => (
              <li key={q.id}>
                <div>
                  <strong>{q.text}</strong>
                  <div className="muted">
                    Answer: {q.options[q.correctOption]}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p>
        <Link to="/admin/games">Back to games</Link>
      </p>
    </div>
  );
}
