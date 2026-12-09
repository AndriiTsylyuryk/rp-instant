import type { LeaderboardRow } from "@rp/shared";
import { formatPoints } from "../lib/format";
import {
  Avatar,
  Board,
  BoardRow,
  BoardTitle,
  Leader,
  Name,
  Place,
  Points,
} from "./Leaderboard.styles";

type Props = {
  title: string;
  top: LeaderboardRow[];
  me: LeaderboardRow;
  /** Number of rows. */
  size: number;
  /** The game is over: the first place is the winner. */
  final?: boolean;
};

/** The leaders and, if not among them, this player in the last row. */
export function Leaderboard({ title, top, me, size, final }: Props) {
  const listed = top.slice(0, size);
  const rows = listed.some((row) => row.nickname === me.nickname)
    ? listed
    : [...listed.slice(0, size - 1), me];

  return (
    <>
      <BoardTitle>{title}</BoardTitle>
      <Board>
        {rows.map((row) => (
          <BoardRow
            key={row.nickname}
            data-me={row.nickname === me.nickname || undefined}
            data-leader={row.rank === 1 || undefined}
          >
            <Place>{String(row.rank).padStart(2, "0")}</Place>
            <Avatar aria-hidden>{row.nickname[0]}</Avatar>
            <Name>
              {row.nickname}
              {row.nickname === me.nickname && " (you)"}
            </Name>
            {row.rank === 1 && (
              <Leader data-winner={final || undefined}>
                {final ? "Winner" : "Leader"}
              </Leader>
            )}
            <Points>{formatPoints(row.score)}</Points>
          </BoardRow>
        ))}
      </Board>
    </>
  );
}
