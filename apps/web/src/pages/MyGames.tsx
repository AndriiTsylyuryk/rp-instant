import { Button, Skeleton, Table, TableBody, TableCell, TableRow, Typography } from "@mui/material";
import { PinJoinCard } from "../components/PinJoinCard";
import { HistoryBox } from "../components/RecentGames.styles";
import { Empty } from "./MyGames.styles";
import { useMyGames } from "../hooks/useMyGames";
import { useT } from "../i18n";
import { formatDay, formatPoints, ordinal } from "../lib/format";

/** The account menu's "Your games": a game to join by its PIN, then every game the fan has played. */
export default function MyGames() {
  const { items, busy, error, hasMore, loadMore } = useMyGames();
  const t = useT();

  return (
    <section>
      <PinJoinCard />
      <Typography variant="h1">{t.me.title}</Typography>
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
          <strong>{t.me.noGames}</strong>
          <p>{t.me.emptyText}</p>
        </Empty>
      )}
      {items.length > 0 && (
        <HistoryBox>
          <Table aria-label={t.menu.yourGames}>
            <TableBody>
              {items.map((g) => (
                <TableRow key={`${g.gameId}:${g.nickname}`}>
                  <TableCell component="th" scope="row">
                    <strong>{g.title}</strong>
                    <small>
                      {g.playedAt && formatDay(Date.parse(g.playedAt))}
                      {g.status !== "ended" && ` · ${t.me.status[g.status]}`}
                    </small>
                  </TableCell>
                  <TableCell>
                    <strong>{g.rank !== null ? ordinal(g.rank) : "–"}</strong>
                    <small>{t.me.pts(formatPoints(g.score))}</small>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </HistoryBox>
      )}
      {error && <p role="alert">{t.me.loadFailed}</p>}
      {hasMore && (
        <Button loading={busy} onClick={() => void loadMore()}>
          {t.me.loadMore}
        </Button>
      )}
    </section>
  );
}
