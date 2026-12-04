import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import type {
  GridColDef,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { listFans } from "../../api/admin";
import type { FanFilter, FanListItem, FanSort } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDay, ordinal } from "../../lib/format";

const SORT_KEYS: Record<string, FanSort> = {
  joinedAt: "first_played_at",
  lastPlayedAt: "last_played_at",
  games: "games",
  points: "points",
  bestFinish: "best_finish",
};

const DEFAULT_SORT: GridSortModel = [{ field: "points", sort: "desc" }];
const SEARCH_DELAY_MS = 300;

const COLUMNS: GridColDef<FanListItem>[] = [
  { field: "nickname", headerName: "Nickname", flex: 1, sortable: false },
  {
    field: "joinedAt",
    headerName: "Joined",
    width: 110,
    valueFormatter: (value: number | null) => formatDay(value),
  },
  {
    field: "lastPlayedAt",
    headerName: "Last played",
    width: 120,
    valueFormatter: (value: number | null) => formatDay(value),
  },
  { field: "games", headerName: "Games", type: "number", width: 90 },
  { field: "points", headerName: "Points", type: "number", width: 110 },
  {
    field: "bestFinish",
    headerName: "Best finish",
    type: "number",
    width: 120,
    valueFormatter: (value: number | null) => ordinal(value),
  },
];

export default function AdminFans() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FanFilter>("everyone");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });
  const [sort, setSort] = useState<GridSortModel>(DEFAULT_SORT);
  const [rows, setRows] = useState<FanListItem[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPagination((p) => ({ ...p, page: 0 }));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const field = sort[0]?.field ?? "points";
  const order = sort[0]?.sort ?? "desc";

  useEffect(() => {
    let current = true;
    setLoading(true);
    listFans({
      page: pagination.page + 1,
      perPage: pagination.pageSize,
      filter,
      q: search || undefined,
      sort: SORT_KEYS[field] ?? "points",
      order,
    })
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
  }, [pagination, filter, search, field, order]);

  return (
    <div>
      <h1>Fans</h1>

      <div className="modal-actions">
        <ToggleButtonGroup
          exclusive
          size="small"
          value={filter}
          onChange={(_, value: FanFilter | null) => {
            if (!value) return;
            setFilter(value);
            setPagination((p) => ({ ...p, page: 0 }));
          }}
        >
          <ToggleButton value="everyone">Everyone</ToggleButton>
          <ToggleButton value="regulars">Regulars · 3+ games</ToggleButton>
          <ToggleButton value="last">Played last game</ToggleButton>
        </ToggleButtonGroup>
        <TextField
          size="small"
          placeholder="Search nickname"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <DataGrid
        rows={rows}
        columns={COLUMNS}
        loading={loading}
        rowCount={rowCount}
        paginationMode="server"
        sortingMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        sortModel={sort}
        onSortModelChange={(model) =>
          setSort(model.length ? model : DEFAULT_SORT)
        }
        pageSizeOptions={[10, 25, 50]}
        disableColumnMenu
        disableRowSelectionOnClick
        onRowClick={(params) => navigate(`/admin/fans/${params.id}`)}
        sx={{ cursor: "pointer" }}
      />
    </div>
  );
}
