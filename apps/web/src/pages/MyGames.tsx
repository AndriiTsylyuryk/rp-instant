import { Button, Skeleton, Table, TableBody, TableCell, TableRow, Typography } from "@mui/material";
import { HistoryBox } from "../components/RecentGames.styles";
import { Empty } from "./MyGames.styles";
import { useMyGames } from "../hooks/useMyGames";
import { formatDay, formatPoints, ordinal } from "../lib/format";

/** The account menu's "Your games": every game the fan has played. */
export default function MyGames() {
  const { items, busy, error, hasMore, loadMore } = useMyGames();

  return (
    <section>
      <Typography variant="h1">Your games.</Typography>
      {items.length === 0 && !busy && !error && (
        <Empty>
          <HistoryBox aria-hidden>
            {[1, 0.6, 0.35].map((opacity) => (
              <div key={opacity} style={{ opacity }}>
                <div>
                  <Skeleton animation={false} width={140} height={10} />
                  <Skeleton animation={false} width={90} height={8} />
                </div>
                <Skeleton animation={false} width={28} height={10} />
              </div>
            ))}
          </HistoryBox>
          <strong>No games yet.</strong>
          <p>Scan the QR on the big screen at your next match. Your games land here.</p>
        </Empty>
      )}
      {items.length > 0 && (
        <HistoryBox>
          <Table aria-label="Your games">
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
                    <strong>{g.rank !== null ? ordinal(g.rank) : "–"}</strong>
                    <small>{formatPoints(g.score)} pts</small>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </HistoryBox>
      )}
      {error && <p role="alert">Could not load games.</p>}
      {hasMore && (
        <Button loading={busy} onClick={() => void loadMore()}>
          Load more
        </Button>
      )}
    </section>
  );
}
