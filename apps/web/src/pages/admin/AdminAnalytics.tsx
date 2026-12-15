import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Alert, Button, Tab, TextField } from "@mui/material";
import { getAnalytics, getGameQuestions } from "../../api/admin";
import type { Analytics, AnalyticsGame, QuestionStat } from "../../api/admin";
import calendar from "../../assets/icons/calendar.svg";
import chevron from "../../assets/icons/chevron-down-muted.svg";
import { describeAdminError } from "../../lib/adminErrors";
import { dayLabel, formatDay, pad2 } from "../../lib/format";
import { Figure } from "./GameDetail.styles";
import {
  AddLink,
  AnalyticsPage,
  Answers,
  AnswersHead,
  Bars,
  ByDate,
  Card,
  Chart,
  ChartHead,
  ChartScroll,
  Extreme,
  Extremes,
  Eyebrow,
  Figures,
  Filters,
  Foot,
  FansLink,
  GamePicker,
  Head,
  Heading,
  Hint,
  Label,
  Note,
  NoteRow,
  Pager,
  PillTabs,
  Presets,
  RangeButton,
  RangeFields,
  RangePanel,
  Sub,
  Table,
  Title,
  Totals,
} from "./AdminAnalytics.styles";

const DAY = 24 * 60 * 60 * 1000;
const PER_PAGE = 10;
const PRESETS = [
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "All time", days: 3650 },
];

const toInput = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
/** The last `days` days up to today, as the values of the date fields. */
const lastDays = (days: number) => ({ from: toInput(Date.now() - days * DAY), to: toInput(Date.now()) });
const startOfDay = (value: string) => new Date(`${value}T00:00:00`).getTime();
const endOfDay = (value: string) => new Date(`${value}T23:59:59.999`).getTime();
const avgRight = (g: AnalyticsGame) =>
  g.played && g.questionCount
    ? `${((g.rightTotal / g.played)).toFixed(1)} / ${g.questionCount}`
    : "—";
/** The share of the arena that played, as the game page shows it. */
const engagement = (played: number, attendance: number) => `${Math.round((played / attendance) * 100)}%`;
/** A count the way the browser's language writes it: 1,316 or 1 316. */
const count = (n: number) => n.toLocaleString();
const percent = (q: QuestionStat) =>
  q.answered ? Math.round((q.right / q.answered) * 100) : 0;

const dateFormat = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" });

// A stable ref: runs when the chart appears, so the newest games are the ones in view.
const showNewest = (el: HTMLElement | null) => {
  if (el) el.scrollLeft = el.scrollWidth;
};

/** "10 Oct – 21 Nov 2026", as the browser's language writes a range. */
function rangeLabel(from: string, to: string): string {
  if (!from || !to) return "Pick dates"; // a cleared date field
  const a = startOfDay(from);
  const b = startOfDay(to);
  return a <= b ? dateFormat.formatRange(a, b) : `${dateFormat.format(a)} – ${dateFormat.format(b)}`;
}

/** Keyed by the game, so another game starts from "loading" and never shows the last one's answers. */
function QuestionsTab({ game, ready }: { game: AnalyticsGame | undefined; ready: boolean }) {
  const gameId = game?.gameId;
  const [questions, setQuestions] = useState<QuestionStat[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gameId) return;
    let current = true;
    getGameQuestions(gameId)
      .then((res) => current && setQuestions(res.questions))
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [gameId]);

  if (!game) {
    return (
      <Card>
        <Note role={ready ? undefined : "status"}>{ready ? "No games in this period." : "Loading games…"}</Note>
      </Card>
    );
  }
  if (error) return <Alert severity="error">{error}</Alert>;

  const ranked = [...(questions ?? [])].sort((a, b) => percent(a) - percent(b));
  const hardest = ranked[0];
  const easiest = ranked.at(-1);

  return (
    <>
      {hardest && easiest && (
        <Extremes>
          {[
            { q: hardest, name: "Hardest", dark: true },
            { q: easiest, name: "Easiest", dark: false },
          ].map(({ q, name, dark }) => (
            <Extreme key={name} data-dark={dark || undefined}>
              <strong>{percent(q)}%</strong>
              <div>
                <span>
                  {name} · Q{pad2(q.position)}
                </span>
                <p>{q.text}</p>
                <small>got it right</small>
              </div>
            </Extreme>
          ))}
        </Extremes>
      )}
      <Card>
        <AnswersHead>
          <h2>Right answers · vs {game.opponent}</h2>
          <span>{count(game.played)} players</span>
        </AnswersHead>
        {!questions && <Note role="status">Loading questions…</Note>}
        {questions?.length === 0 && <Note>No questions in this game.</Note>}
        {questions && questions.length > 0 && (
          <Answers>
            {questions.map((q) => (
              <li key={q.position}>
                <span>{pad2(q.position)}</span>
                <p title={q.text}>{q.text}</p>
                <div aria-hidden>
                  <i style={{ width: `${percent(q)}%` }} />
                </div>
                <strong>{percent(q)}%</strong>
              </li>
            ))}
          </Answers>
        )}
      </Card>
      <Hint>◆ Questions under 30% right are worth rewording before you use them again.</Hint>
    </>
  );
}

export default function AdminAnalytics() {
  const [tab, setTab] = useState(0);
  const [from, setFrom] = useState(() => lastDays(90).from);
  const [to, setTo] = useState(() => lastDays(90).to);
  const [range, setRange] = useState<HTMLElement | null>(null);
  const [gameId, setGameId] = useState("");
  const [page, setPage] = useState(1);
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
    // Only the games with a head count say anything about the arena.
    const counted = games.filter((g) => g.attendance);
    const arena = counted.reduce((s, g) => s + (g.attendance ?? 0), 0);
    return {
      played,
      engagement: arena ? engagement(counted.reduce((s, g) => s + g.played, 0), arena) : null,
      counted: counted.length,
      signedUp: games.reduce((s, g) => s + g.signedUp, 0),
      avgRight: played && questions ? `${(right / played).toFixed(1)} / ${(questions / games.length).toFixed(0)}` : "—",
    };
  }, [games]);
  const first = games[0];
  const last = games.at(-1);
  // By question looks at one game: the one picked, else the newest.
  const picked = games.find((g) => g.gameId === gameId) ?? last;
  const best = games.reduce<AnalyticsGame | null>((b, g) => (!b || g.played > b.played ? g : b), null);

  // The newest game first; a page is 10 of them. New dates may leave fewer pages than before.
  const pages = Math.max(1, Math.ceil(games.length / PER_PAGE));
  const shownPage = Math.min(page, pages);
  const rows = [...games].reverse().slice((shownPage - 1) * PER_PAGE, shownPage * PER_PAGE);

  return (
    <AnalyticsPage>
      <Head>
        <Heading>
          <Eyebrow>{data && `${games.length} ${games.length === 1 ? "game" : "games"}`}</Eyebrow>
          <Title>Analytics.</Title>
        </Heading>
        <Filters>
          {tab === 2 && picked ? (
            <GamePicker aria-label="Game" value={picked.gameId} onChange={(e) => setGameId(e.target.value)}>
              {[...games].reverse().map((g) => (
                <option key={g.gameId} value={g.gameId}>
                  vs {g.opponent} · {dayLabel(g.startsAt, true)}
                </option>
              ))}
            </GamePicker>
          ) : (
            <>
              <RangeButton
                type="button"
                aria-haspopup="dialog"
                aria-expanded={Boolean(range)}
                onClick={(e) => setRange(e.currentTarget)}
              >
                <img src={calendar} alt="" width={16} height={16} />
                {rangeLabel(from, to)}
                <img src={chevron} alt="" width={16} height={16} />
              </RangeButton>
              <RangePanel
                open={Boolean(range)}
                anchorEl={range}
                onClose={() => setRange(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <RangeFields>
                  <TextField size="small" type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  <TextField size="small" type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  <Presets>
                    {PRESETS.map((p) => (
                      <Button
                        key={p.label}
                        size="small"
                        onClick={() => {
                          const dates = lastDays(p.days);
                          setFrom(dates.from);
                          setTo(dates.to);
                          setRange(null);
                        }}
                      >
                        {p.label}
                      </Button>
                    ))}
                  </Presets>
                </RangeFields>
              </RangePanel>
            </>
          )}
          <PillTabs
            value={tab}
            onChange={(_, v: number) => setTab(v)}
            variant="scrollable"
            scrollButtons={false}
            aria-label="Analytics view"
          >
            <Tab label="By game" />
            <Tab label="By date" />
            <Tab label="By question" />
            <Tab label="By people" />
          </PillTabs>
        </Filters>
      </Head>

      {error && <Alert severity="error">{error}</Alert>}
      {data?.truncated && (
        <Alert severity="info">Too many games in this period, showing the first 200. Narrow the dates.</Alert>
      )}

      {tab === 0 && (data || !error) && (
        <Card>
          {!data && <Note role="status">Loading games…</Note>}
          {data && games.length === 0 && <Note>No games in this period.</Note>}
          {games.length > 0 && (
            <>
              <Table>
                <thead>
                  <tr>
                    <th scope="col">Game</th>
                    <th scope="col">Date</th>
                    <th scope="col">Played</th>
                    <th scope="col">Engagement</th>
                    <th scope="col">Signed up</th>
                    <th scope="col">Avg right</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((g) => (
                    <tr key={g.gameId}>
                      <td>vs {g.opponent}</td>
                      <td>{dayLabel(g.startsAt, true)}</td>
                      <td>{count(g.played)}</td>
                      <td>
                        <Label>Engagement</Label>
                        {g.attendance ? (
                          engagement(g.played, g.attendance)
                        ) : (
                          <>
                            –<AddLink to={`/admin/games/${g.gameId}`}>Add attendance</AddLink>
                          </>
                        )}
                      </td>
                      <td>
                        <Label>Signed up</Label>
                        {count(g.signedUp)}
                      </td>
                      <td>
                        <Label>Avg right</Label>
                        {avgRight(g)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td />
                    <td>{count(totals.played)}</td>
                    <td>
                      <Label>Engagement</Label>
                      {totals.engagement ?? "–"}
                      {totals.engagement && (
                        <Sub>
                          {totals.counted} of {games.length} games
                        </Sub>
                      )}
                    </td>
                    <td>
                      <Label>Signed up</Label>
                      {count(totals.signedUp)}
                    </td>
                    <td>
                      <Label>Avg right</Label>
                      {totals.avgRight}
                    </td>
                  </tr>
                </tfoot>
              </Table>
              {pages > 1 && (
                <Foot>
                  <p>
                    Showing {(shownPage - 1) * PER_PAGE + 1}–{(shownPage - 1) * PER_PAGE + rows.length} of{" "}
                    {games.length} games
                  </p>
                  <Pager
                    count={pages}
                    page={shownPage}
                    siblingCount={0}
                    variant="outlined"
                    shape="rounded"
                    onChange={(_, next) => setPage(next)}
                  />
                </Foot>
              )}
            </>
          )}
        </Card>
      )}

      {tab === 1 && (data || !error) && (
        <ByDate>
          <Chart>
            <ChartHead>
              <h2>Players per game</h2>
              {first?.startsAt && last?.startsAt && <span>{monthFormat.formatRange(first.startsAt, last.startsAt)}</span>}
            </ChartHead>
            {!data && <Note role="status">Loading games…</Note>}
            {data && games.length === 0 && <Note>No games in this period.</Note>}
            {games.length > 0 && (
              <ChartScroll ref={showNewest} tabIndex={0} role="region" aria-label="Players per game">
                <Bars>
                  {games.map((g, i) => (
                    <li key={g.gameId} data-latest={i === games.length - 1 || undefined}>
                      <strong>{count(g.played)}</strong>
                      <span aria-hidden style={{ "--share": best?.played ? g.played / best.played : 0 } as CSSProperties} />
                      <time>{dayLabel(g.startsAt)}</time>
                    </li>
                  ))}
                </Bars>
              </ChartScroll>
            )}
          </Chart>
          <Figures>
            <Figure>
              <dt>Average per game</dt>
              <dd>{games.length ? count(Math.round(totals.played / games.length)) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>Since first game</dt>
              <dd>
                {first && last && first.played
                  ? `${last.played >= first.played ? "+" : ""}${Math.round(((last.played - first.played) / first.played) * 100)}%`
                  : "—"}
              </dd>
            </Figure>
            <Figure>
              <dt>Best night</dt>
              <dd>{best ? formatDay(best.startsAt) : "—"}</dd>
            </Figure>
          </Figures>
        </ByDate>
      )}

      {tab === 2 && (data || !error) && <QuestionsTab key={picked?.gameId} game={picked} ready={Boolean(data)} />}

      {tab === 3 && (data || !error) && (
        <>
          <Totals>
            <Figure>
              <dt>Played</dt>
              <dd>{data ? count(totals.played) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>Signed up</dt>
              <dd>{data ? count(totals.signedUp) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>Came back for 2+ games (all time)</dt>
              <dd>{data ? count(data.cameBack) : "—"}</dd>
            </Figure>
          </Totals>
          <NoteRow>
            <Hint>◆ Played and signed up cover the selected dates; the return count covers all games.</Hint>
            <FansLink to="/admin/fans">See every fan →</FansLink>
          </NoteRow>
        </>
      )}
    </AnalyticsPage>
  );
}
