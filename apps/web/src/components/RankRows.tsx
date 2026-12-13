import type { ComponentType } from "react";
import type { LeaderboardRow } from "@rp/shared";
import { formatPoints, pad2 } from "../lib/format";

/** Place, nickname and points, in the list (`List`) the big screen picks. */
export function RankRows({
  rows,
  List,
}: {
  rows: LeaderboardRow[];
  List: ComponentType<{ children: React.ReactNode }>;
}) {
  return (
    <List>
      {rows.map((row) => (
        <li key={row.rank}>
          <span>{pad2(row.rank)}</span>
          <span>{row.nickname}</span>
          <span>{formatPoints(row.score)}</span>
        </li>
      ))}
    </List>
  );
}
