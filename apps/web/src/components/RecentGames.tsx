import { Button, Table, TableBody, TableCell, TableRow } from "@mui/material";
import { useMyGames } from "../hooks/useMyGames";
import { formatDay, formatPoints, ordinal } from "../lib/format";
import { Eyebrow, HistoryBox, Place, Points, Tonight } from "./RecentGames.styles";

export function RecentGames() {
  const { items, busy, error, hasMore, loadMore } = useMyGames();

  const latest = items[0];
  const today = latest?.playedAt
    ? new Date(latest.playedAt).toDateString() === new Date().toDateString()
    : false;

  return (
    <div>
      {latest && (
        <Tonight>
          <Eyebrow>
            {today ? "Tonight" : "Last game"} · {latest.title}
          </Eyebrow>
          <div>
            {latest.rank !== null && latest.players !== null && (
              <div>
                <Place>{ordinal(latest.rank)}</Place>
                <small>of {latest.players} players</small>
              </div>
            )}
            <div>
              <Points>{formatPoints(latest.score)}</Points>
              <small>points</small>
            </div>
          </div>
        </Tonight>
      )}

      <Eyebrow style={{ paddingTop: 22 }}>History</Eyebrow>
      {items.length === 0 && !busy && !error && <p>No games yet.</p>}
      <HistoryBox>
        <Table aria-label="History">
          <TableBody>
            {items.map((g) => (
              <TableRow key={`${g.gameId}:${g.nickname}`}>
                <TableCell component="th" scope="row">
                  <strong>{g.title}</strong>
                  <small>
                    {g.playedAt && formatDay(Date.parse(g.playedAt))}
                    {g.status !== "ended" && ` · ${g.status}`}
                  </small>
                </TableCell>
                <TableCell>
                  <strong>{formatPoints(g.score)}</strong>
                  {g.rank !== null && <small>{ordinal(g.rank)}</small>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </HistoryBox>
      {error && <p role="alert">Could not load games.</p>}
      {hasMore && (
        <Button loading={busy} onClick={() => void loadMore()}>
          Load more
        </Button>
      )}
    </div>
  );
}
