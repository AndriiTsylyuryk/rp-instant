import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, ToggleButton } from "@mui/material";
import { listFans } from "../../api/admin";
import type { FanFilter, FanListItem, FanSort, Page as Paged } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { dayLabel, formatPoints, ordinal, pad2 } from "../../lib/format";
import {
  Card,
  Eyebrow,
  Foot,
  Heading,
  Label,
  Name,
  Note,
  Page,
  Pager,
  Search,
  Segments,
  SortButton,
  Table,
  Title,
  Toolbar,
} from "./AdminFans.styles";

const PER_PAGE = 10;
const SEARCH_DELAY_MS = 300;

const FILTERS: { value: FanFilter; label: string }[] = [
  { value: "everyone", label: "Everyone" },
  { value: "regulars", label: "Regulars · 3+ games" },
  { value: "last", label: "Played last game" },
];

type Order = "asc" | "desc";
type Sort = { by: FanSort; order: Order };

const DEFAULT_SORT: Sort = { by: "points", order: "desc" };

/** The heads in column order; the ones with `by` sort the list, `first` is the order of the first click. */
const HEADS: { label: string; by?: FanSort; first?: Order }[] = [
  { label: "#" },
  { label: "Nickname" },
  { label: "Joined", by: "first_played_at", first: "desc" },
  { label: "Last played", by: "last_played_at", first: "desc" },
  { label: "Games", by: "games", first: "desc" },
  { label: "Overall points", by: "points", first: "desc" },
  { label: "Best finish", by: "best_finish", first: "asc" },
];

export default function AdminFans() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FanFilter>("everyone");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<FanListItem> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let current = true; // a slow answer to an older request must not replace a newer page
    listFans({
      page,
      perPage: PER_PAGE,
      filter,
      q: search || undefined,
      sort: sort.by,
      order: sort.order,
    })
      .then((res) => {
        if (!current) return;
        if (res.items.length === 0 && page > 1) {
          setPage(Math.max(1, res.totalPages));
          return;
        }
        setData(res);
        setError(null);
      })
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [page, filter, search, sort]);

  function sortBy(by: FanSort, first: Order) {
    setSort((s) => ({ by, order: s.by === by ? (s.order === "asc" ? "desc" : "asc") : first }));
    setPage(1);
  }

  const filtered = filter !== "everyone" || Boolean(search);

  return (
    <Page>
      <Heading>
        <Eyebrow>{data && `${data.totalItems} ${filtered ? "found" : "signed up"}`}</Eyebrow>
        <Title>Fans.</Title>
      </Heading>

      {error && <Alert severity="error">{error}</Alert>}

      <Card>
        <Toolbar role="search" onSubmit={(e) => e.preventDefault()}>
          <Segments
            exclusive
            aria-label="Show"
            value={filter}
            onChange={(_, value: FanFilter | null) => {
              if (!value) return;
              setFilter(value);
              setPage(1);
            }}
          >
            {FILTERS.map((f) => (
              <ToggleButton key={f.value} value={f.value}>
                {f.label}
              </ToggleButton>
            ))}
          </Segments>
          <Search
            type="search"
            value={query}
            placeholder="Search nickname"
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { "aria-label": "Search nickname" } }}
          />
        </Toolbar>

        {!data && !error && <Note role="status">Loading fans…</Note>}
        {data && data.items.length === 0 && (
          <Note>
            {filtered
              ? "No fans match."
              : "No fans yet. Players show up here once they sign up after a game."}
          </Note>
        )}

        {data && data.items.length > 0 && (
          <>
            <Table>
              <thead>
                <tr>
                  {HEADS.map(({ label, by, first }) => {
                    const active = by !== undefined && by === sort.by;
                    return (
                      <th
                        key={label}
                        scope="col"
                        aria-label={label === "#" ? "Position" : undefined}
                        aria-sort={
                          active ? (sort.order === "asc" ? "ascending" : "descending") : undefined
                        }
                      >
                        {by ? (
                          <SortButton type="button" onClick={() => sortBy(by, first ?? "desc")}>
                            {label}
                            {active && <span aria-hidden> {sort.order === "asc" ? "↑" : "↓"}</span>}
                          </SortButton>
                        ) : (
                          label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {data.items.map((fan, i) => (
                  <tr
                    key={fan.id}
                    onClick={(e) => {
                      // The nickname link handles its own click.
                      if (!(e.target as HTMLElement).closest("a")) navigate(`/admin/fans/${fan.id}`);
                    }}
                  >
                    <td>{pad2((page - 1) * PER_PAGE + i + 1)}</td>
                    <td>
                      <Name to={`/admin/fans/${fan.id}`}>{fan.nickname}</Name>
                    </td>
                    <td>
                      <Label>Joined</Label>
                      {dayLabel(fan.joinedAt)}
                    </td>
                    <td>
                      <Label>Last played</Label>
                      {dayLabel(fan.lastPlayedAt)}
                    </td>
                    <td>
                      <Label>Games</Label>
                      {fan.games}
                    </td>
                    <td>{formatPoints(fan.points)}</td>
                    <td>
                      <Label>Best finish</Label>
                      {fan.bestFinish === null ? "—" : ordinal(fan.bestFinish)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Foot>
              <p>
                Showing {data.items.length} of {data.totalItems} · click a fan to see their games
              </p>
              {data.totalPages > 1 && (
                <Pager
                  count={data.totalPages}
                  page={page}
                  siblingCount={0}
                  variant="outlined"
                  shape="rounded"
                  onChange={(_, next) => setPage(next)}
                />
              )}
            </Foot>
          </>
        )}
      </Card>
    </Page>
  );
}
