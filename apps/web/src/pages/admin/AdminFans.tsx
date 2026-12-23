import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, ToggleButton } from "@mui/material";
import { listFans } from "../../api/admin";
import type { FanFilter, FanListItem, FanSort, Page as Paged } from "../../api/admin";
import { useT } from "../../i18n";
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

const FILTERS: { value: FanFilter; label: "everyone" | "regulars" | "lastGame" }[] = [
  { value: "everyone", label: "everyone" },
  { value: "regulars", label: "regulars" },
  { value: "last", label: "lastGame" },
];

type Order = "asc" | "desc";
type Sort = { by: FanSort; order: Order };

const DEFAULT_SORT: Sort = { by: "points", order: "desc" };

type Head = "position" | "nickname" | "joined" | "lastPlayed" | "games" | "overallPoints" | "bestFinish";

/** The heads in column order; the ones with `by` sort the list, `first` is the order of the first click. */
const HEADS: { head: Head; by?: FanSort; first?: Order }[] = [
  { head: "position" },
  { head: "nickname" },
  { head: "joined", by: "first_played_at", first: "desc" },
  { head: "lastPlayed", by: "last_played_at", first: "desc" },
  { head: "games", by: "games", first: "desc" },
  { head: "overallPoints", by: "points", first: "desc" },
  { head: "bestFinish", by: "best_finish", first: "asc" },
];

export default function AdminFans() {
  const navigate = useNavigate();
  const tt = useT();
  const t = tt.admin.fans;
  const headLabel = (head: Head) => (head === "position" ? "#" : head === "nickname" ? tt.nickname : t[head]);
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
        <Eyebrow>{data && (filtered ? t.found(data.totalItems) : t.signedUp(data.totalItems))}</Eyebrow>
        <Title>{t.title}</Title>
      </Heading>

      {error && <Alert severity="error">{error}</Alert>}

      <Card>
        <Toolbar role="search" onSubmit={(e) => e.preventDefault()}>
          <Segments
            exclusive
            aria-label={t.show}
            value={filter}
            onChange={(_, value: FanFilter | null) => {
              if (!value) return;
              setFilter(value);
              setPage(1);
            }}
          >
            {FILTERS.map((f) => (
              <ToggleButton key={f.value} value={f.value}>
                {t[f.label]}
              </ToggleButton>
            ))}
          </Segments>
          <Search
            type="search"
            value={query}
            placeholder={t.search}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { "aria-label": t.search } }}
          />
        </Toolbar>

        {!data && !error && <Note role="status">{t.loading}</Note>}
        {data && data.items.length === 0 && <Note>{filtered ? t.noMatch : t.none}</Note>}

        {data && data.items.length > 0 && (
          <>
            <Table>
              <thead>
                <tr>
                  {HEADS.map(({ head, by, first }) => {
                    const active = by !== undefined && by === sort.by;
                    const label = headLabel(head);
                    return (
                      <th
                        key={head}
                        scope="col"
                        aria-label={head === "position" ? t.position : undefined}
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
                      <Label>{t.joined}</Label>
                      {dayLabel(fan.joinedAt)}
                    </td>
                    <td>
                      <Label>{t.lastPlayed}</Label>
                      {dayLabel(fan.lastPlayedAt)}
                    </td>
                    <td>
                      <Label>{t.games}</Label>
                      {fan.games}
                    </td>
                    <td>{formatPoints(fan.points)}</td>
                    <td>
                      <Label>{t.bestFinish}</Label>
                      {fan.bestFinish === null ? "—" : ordinal(fan.bestFinish)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Foot>
              <p>{t.showing(data.items.length, data.totalItems)}</p>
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
