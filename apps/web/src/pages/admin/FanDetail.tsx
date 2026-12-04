import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { getFan } from "../../api/admin";
import type { FanDetail as Detail, FanGameRow } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDay, ordinal } from "../../lib/format";

const COLUMNS: GridColDef<FanGameRow>[] = [
  {
    field: "opponent",
    headerName: "Game",
    flex: 1,
    valueFormatter: (value: string) => `vs ${value}`,
  },
  {
    field: "playedAt",
    headerName: "Date",
    width: 120,
    valueFormatter: (value: number | null) => formatDay(value),
  },
  {
    field: "right",
    headerName: "Right",
    width: 100,
    valueGetter: (_, row) => `${row.right} / ${row.questions}`,
  },
  { field: "points", headerName: "Points", type: "number", width: 110 },
  {
    field: "finish",
    headerName: "Finish",
    width: 100,
    valueFormatter: (value: number | null) => ordinal(value),
  },
];

export default function FanDetail() {
  const { id = "" } = useParams();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    getFan(id)
      .then((res) => current && setData(res))
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [id]);

  if (!data) {
    return error ? <p role="alert">{error}</p> : <p>Loading…</p>;
  }

  const { fan, games } = data;

  return (
    <div>
      <p>
        <Link to="/admin/fans">← All fans</Link>
      </p>
      <h1>{fan.nickname}</h1>
      <p className="muted">
        Joined {formatDay(fan.joinedAt)} · {fan.games} games
      </p>

      <div className="stats">
        <div className="stat">
          <span className="muted">Rank</span>
          <strong>{ordinal(fan.rank)}</strong>
        </div>
        <div className="stat">
          <span className="muted">Points</span>
          <strong>{fan.points}</strong>
        </div>
        <div className="stat">
          <span className="muted">Right answers</span>
          <strong>
            {fan.right} / {fan.questions}
          </strong>
        </div>
      </div>

      <h2>Games played</h2>
      <DataGrid
        rows={games}
        columns={COLUMNS}
        getRowId={(row) => row.gameId}
        hideFooter
        disableColumnMenu
        disableRowSelectionOnClick
      />
    </div>
  );
}
