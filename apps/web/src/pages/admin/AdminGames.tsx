import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listGames } from "../../api/admin";
import type { AdminGameSummary, Page } from "../../api/admin";
import { StatusBadge } from "../../components/StatusBadge";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDateTime } from "../../lib/datetime";

/** Games tab: the club's games, with a link to the game or to the wizard. */
export default function AdminGames() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<AdminGameSummary> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listGames(page)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(describeAdminError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <div>
      <div className="page-head">
        <h1>Games</h1>
        <Link className="btn primary" to="/admin/games/new">
          New game
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      {data && data.items.length === 0 && (
        <p>No games yet. Create the first one.</p>
      )}

      {data && data.items.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Game</th>
              <th>Match</th>
              <th>Starts</th>
              <th>Status</th>
              <th>PIN</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.items.map((game) => (
              <tr key={game.id}>
                <td>{game.title}</td>
                <td>
                  {game.homeTeam} vs {game.opponent}
                  {game.stadium ? ` · ${game.stadium}` : ""}
                </td>
                <td>{formatDateTime(game.startsAt)}</td>
                <td>
                  <StatusBadge status={game.status} />
                </td>
                <td>{game.code || "—"}</td>
                <td>
                  <Link
                    to={
                      game.status === "draft"
                        ? `/admin/games/${game.id}/edit?step=2`
                        : `/admin/games/${game.id}`
                    }
                  >
                    {game.status === "draft" ? "Continue setup" : "Open"}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {data && data.totalPages > 1 && (
        <div className="pager">
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>
            {data.page} / {data.totalPages}
          </span>
          <button
            className="btn"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
