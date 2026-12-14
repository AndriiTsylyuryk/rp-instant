import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { COUNTDOWN_MS } from "@rp/shared";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridPaginationModel } from "@mui/x-data-grid";
import { listGames } from "../../api/admin";
import type { AdminGameSummary } from "../../api/admin";
import { StatusBadge } from "../../components/StatusBadge";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDateTime } from "../../lib/datetime";
import { formatDay } from "../../lib/format";

const PAGE_SIZE = 10;

const gamePath = (game: AdminGameSummary) =>
  game.status === "draft"
    ? `/admin/games/${game.id}/edit?step=2`
    : `/admin/games/${game.id}`;

const COLUMNS: GridColDef<AdminGameSummary>[] = [
  { field: "title", headerName: "Game", flex: 1, minWidth: 160 },
  {
    field: "match",
    headerName: "Match",
    flex: 1,
    minWidth: 200,
    valueGetter: (_, game) => `${game.homeTeam} vs ${game.opponent}`,
  },
  {
    field: "startsAt",
    headerName: "Countdown starts",
    width: 170,
    valueGetter: (_, game) =>
      game.startsAt === null
        ? `Manual · ${formatDay(game.date)}`
        : formatDateTime(game.startsAt - COUNTDOWN_MS),
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: ({ row }) => <StatusBadge status={row.status} />,
  },
  {
    field: "code",
    headerName: "PIN",
    width: 90,
    valueFormatter: (value: string) => value || "—",
  },
  {
    field: "action",
    headerName: "",
    width: 130,
    renderCell: ({ row }) => (
      <Link to={gamePath(row)}>
        {row.status === "draft" ? "Continue setup" : "Open"}
      </Link>
    ),
  },
];

/** Games tab: the club's games, with a link to the game or to the wizard. */
export default function AdminGames() {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState<GridPaginationModel>({
    page: 0,
    pageSize: PAGE_SIZE,
  });
  const [rows, setRows] = useState<AdminGameSummary[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    listGames(pagination.page + 1)
      .then((res) => {
        if (!current) return;
        setRows(res.items);
        setRowCount(res.totalItems);
        setError(null);
      })
      .catch((err) => current && setError(describeAdminError(err)))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [pagination.page]);

  return (
    <div>
      <div className="page-head">
        <h1>Games</h1>
        <Link className="btn primary" to="/admin/games/new">
          New game
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}

      <DataGrid
        rows={rows}
        columns={COLUMNS}
        loading={loading}
        rowCount={rowCount}
        paginationMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        pageSizeOptions={[PAGE_SIZE]}
        disableColumnMenu
        disableColumnSorting
        disableRowSelectionOnClick
        onRowClick={({ row }) => navigate(gamePath(row))}
        sx={{ cursor: "pointer" }}
        localeText={{ noRowsLabel: "No games yet. Create the first one." }}
      />
    </div>
  );
}
