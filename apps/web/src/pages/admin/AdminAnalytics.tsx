import { useEffect, useMemo, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { BarChart } from "@mui/x-charts/BarChart";
import {
  Button,
  LinearProgress,
  MenuItem,
  Tab,
  Tabs,
  TextField,
} from "@mui/material";
import { getAnalytics, getGameQuestions } from "../../api/admin";
import type { Analytics, AnalyticsGame, QuestionStat } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { formatDay } from "../../lib/format";

const DAY = 24 * 60 * 60 * 1000;
const PRESETS = [
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "All time", days: 3650 },
];

const toInput = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const startOfDay = (value: string) => new Date(`${value}T00:00:00`).getTime();
const endOfDay = (value: string) => new Date(`${value}T23:59:59.999`).getTime();
const avgRight = (g: AnalyticsGame) =>
  g.played && g.questionCount
    ? `${((g.rightTotal / g.played)).toFixed(1)} / ${g.questionCount}`
    : "—";
const percent = (q: QuestionStat) =>
  q.answered ? Math.round((q.right / q.answered) * 100) : 0;

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const COLUMNS: GridColDef<AnalyticsGame>[] = [
  { field: "opponent", headerName: "Game", flex: 1, minWidth: 160, valueGetter: (_, g) => `vs ${g.opponent}` },
  { field: "startsAt", headerName: "Date", width: 110, valueFormatter: (v: number | null) => formatDay(v) },
  { field: "played", headerName: "Played", type: "number", width: 100 },
  { field: "signedUp", headerName: "Signed up", type: "number", width: 110 },
  { field: "avgRight", headerName: "Avg right", width: 120, valueGetter: (_, g) => avgRight(g) },
];

function QuestionsTab({ games }: { games: AnalyticsGame[] }) {
  const [gameId, setGameId] = useState("");
  const [questions, setQuestions] = useState<QuestionStat[]>([]);
  const [error, setError] = useState<string | null>(null);
  const selected = games.some((g) => g.gameId === gameId) ? gameId : (games.at(-1)?.gameId ?? "");

  useEffect(() => {
    if (!selected) return;
    let current = true;
    getGameQuestions(selected)
      .then((res) => current && (setQuestions(res.questions), setError(null)))
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [selected]);

  if (!selected) return <p>No games in this period.</p>;
  const ranked = [...questions].sort((a, b) => percent(a) - percent(b));
  const hardest = ranked[0];
  const easiest = ranked.at(-1);

  return (
    <>
      <TextField select size="small" label="Game" value={selected} onChange={(e) => setGameId(e.target.value)}>
        {[...games].reverse().map((g) => (
          <MenuItem key={g.gameId} value={g.gameId}>
            vs {g.opponent} · {formatDay(g.startsAt)}
          </MenuItem>
        ))}
      </TextField>
      {error && <p role="alert">{error}</p>}
      {hardest && easiest && (
        <div className="stats">
          <Stat label={`Hardest · Q${hardest.position}`} value={`${percent(hardest)}% · ${hardest.text}`} />
          <Stat label={`Easiest · Q${easiest.position}`} value={`${percent(easiest)}% · ${easiest.text}`} />
        </div>
      )}
      {questions.map((q) => (
        <div key={q.position} style={{ display: "grid", gridTemplateColumns: "2rem 1fr 200px 3rem", gap: 12, alignItems: "center", margin: "8px 0" }}>
          <span>{String(q.position).padStart(2, "0")}</span>
          <span>{q.text}</span>
          <LinearProgress variant="determinate" value={percent(q)} />
          <span>{percent(q)}%</span>
        </div>
      ))}
      <p>Questions under 30% right are worth rewording before you use them again.</p>
    </>
  );
}

export default function AdminAnalytics() {
  const [tab, setTab] = useState(0);
  const [from, setFrom] = useState(() => toInput(Date.now() - 90 * DAY));
  const [to, setTo] = useState(() => toInput(Date.now()));
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!from || !to) return;
    let current = true;
    getAnalytics({ from: startOfDay(from), to: endOfDay(to) })
      .then((res) => current && (setData(res), setError(null)))
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [from, to]);

  const games = useMemo(() => data?.games ?? [], [data]);
  const totals = useMemo(() => {
    const played = games.reduce((s, g) => s + g.played, 0);
    const right = games.reduce((s, g) => s + g.rightTotal, 0);
    const questions = games.reduce((s, g) => s + g.questionCount, 0);
    return {
      played,
      signedUp: games.reduce((s, g) => s + g.signedUp, 0),
      avgRight: played && questions ? `${(right / played).toFixed(1)} / ${(questions / games.length).toFixed(0)}` : "—",
    };
  }, [games]);
  const first = games[0];
  const last = games.at(-1);
  const best = games.reduce<AnalyticsGame | null>((b, g) => (!b || g.played > b.played ? g : b), null);

  return (
    <div>
      <div className="page-head">
        <h1>Analytics</h1>
        <Tabs value={tab} onChange={(_, v: number) => setTab(v)}>
          <Tab label="By game" />
          <Tab label="By date" />
          <Tab label="By question" />
          <Tab label="By people" />
        </Tabs>
      </div>

      <div className="modal-actions">
        <TextField size="small" type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField size="small" type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
        {PRESETS.map((p) => (
          <Button key={p.label} size="small" onClick={() => (setFrom(toInput(Date.now() - p.days * DAY)), setTo(toInput(Date.now())))}>
            {p.label}
          </Button>
        ))}
      </div>

      {error && <p role="alert">{error}</p>}
      {data?.truncated && <p>Too many games in this period, showing the first 200. Narrow the dates.</p>}

      {tab === 0 && (
        <>
          <div className="stats">
            <Stat label="Games" value={games.length} />
            <Stat label="Played" value={totals.played} />
            <Stat label="Signed up" value={totals.signedUp} />
            <Stat label="Avg right" value={totals.avgRight} />
          </div>
          <DataGrid rows={[...games].reverse()} getRowId={(g) => g.gameId} columns={COLUMNS} loading={!data && !error} disableColumnMenu disableRowSelectionOnClick pageSizeOptions={[10]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} localeText={{ noRowsLabel: "No games in this period." }} />
        </>
      )}

      {tab === 1 && (
        <>
          <div className="stats">
            <Stat label="Average per game" value={games.length ? Math.round(totals.played / games.length) : "—"} />
            <Stat label="Since first game" value={first && last && first.played ? `${last.played >= first.played ? "+" : ""}${Math.round(((last.played - first.played) / first.played) * 100)}%` : "—"} />
            <Stat label="Best night" value={best ? formatDay(best.startsAt) : "—"} />
          </div>
          <div style={{ overflowX: "auto" }}>
            <BarChart
              height={320}
              width={Math.max(600, games.length * 70)}
              xAxis={[{ scaleType: "band", data: games.map((g) => formatDay(g.startsAt)) }]}
              series={[{ data: games.map((g) => g.played), label: "Players per game" }]}
              hideLegend
            />
          </div>
        </>
      )}

      {tab === 2 && <QuestionsTab games={games} />}

      {tab === 3 && (
        <>
          <div className="stats">
            <Stat label="Played" value={totals.played} />
            <Stat label="Signed up" value={totals.signedUp} />
            <Stat label="Came back for 2+ games (all time)" value={data?.cameBack ?? "—"} />
          </div>
          <p>Played and signed up cover the selected dates; the return count covers all games.</p>
        </>
      )}
    </div>
  );
}
