import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Alert, Button, Tab, TextField } from "@mui/material";
import { answerShares } from "@rp/shared";
import { getAnalytics, getGameQuestions } from "../../api/admin";
import type { Analytics, AnalyticsGame, PromoStat, QuestionStat } from "../../api/admin";
import calendar from "../../assets/icons/calendar.svg";
import chevron from "../../assets/icons/chevron-down-muted.svg";
import { dateLocale, useT } from "../../i18n";
import { describeAdminError } from "../../lib/adminErrors";
import { dayLabel, formatDay, formatDecimal, optionLetter, pad2 } from "../../lib/format";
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
  { label: "days30", days: 30 },
  { label: "days90", days: 90 },
  { label: "allTime", days: 3650 },
] as const;

const toInput = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
/** The last `days` days up to today, as the values of the date fields. */
const lastDays = (days: number) => ({ from: toInput(Date.now() - days * DAY), to: toInput(Date.now()) });
const startOfDay = (value: string) => new Date(`${value}T00:00:00`).getTime();
const endOfDay = (value: string) => new Date(`${value}T23:59:59.999`).getTime();
const avgRight = (g: AnalyticsGame) =>
  g.played && g.questionCount
    ? `${formatDecimal(g.rightTotal / g.played)} / ${g.questionCount}`
    : "—";
/** The share of the arena that played, as the game page shows it. */
const engagement = (played: number, attendance: number) => `${Math.round((played / attendance) * 100)}%`;
/** A count the way the chosen language writes it: 1,316 or 1 316. */
const count = (n: number) => n.toLocaleString(dateLocale());
const percent = (q: QuestionStat) =>
  q.answered ? Math.round((q.right / q.answered) * 100) : 0;

const dateFormat = () => new Intl.DateTimeFormat(dateLocale(), { day: "numeric", month: "short", year: "numeric" });
const monthFormat = () => new Intl.DateTimeFormat(dateLocale(), { month: "short", year: "numeric" });

// A stable ref: runs when the chart appears, so the newest games are the ones in view.
const showNewest = (el: HTMLElement | null) => {
  if (el) el.scrollLeft = el.scrollWidth;
};

/** "10 Oct – 21 Nov 2026", as the chosen language writes a range; `empty` for a cleared date field. */
function rangeLabel(from: string, to: string, empty: string): string {
  if (!from || !to) return empty;
  const a = startOfDay(from);
  const b = startOfDay(to);
  const format = dateFormat();
  return a <= b ? format.formatRange(a, b) : `${format.format(a)} – ${format.format(b)}`;
}

/** Keyed by the game, so another game starts from "loading" and never shows the last one's answers. */
function QuestionsTab({ game, ready }: { game: AnalyticsGame | undefined; ready: boolean }) {
  const gameId = game?.gameId;
  const tt = useT();
  const t = tt.admin.analytics;
  const [questions, setQuestions] = useState<QuestionStat[] | null>(null);
  const [promos, setPromos] = useState<PromoStat[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gameId) return;
    let current = true;
    getGameQuestions(gameId)
      .then((res) => {
        if (!current) return;
        setQuestions(res.questions);
        setPromos(res.promos);
      })
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [gameId]);

  if (!game) {
    return (
      <Card>
        <Note role={ready ? undefined : "status"}>{ready ? t.noGames : t.loadingGames}</Note>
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
            { q: hardest, name: t.hardest, dark: true },
            { q: easiest, name: t.easiest, dark: false },
          ].map(({ q, name, dark }) => (
            <Extreme key={name} data-dark={dark || undefined}>
              <strong>{percent(q)}%</strong>
              <div>
                <span>
                  {name} · {tt.game.q}
                  {pad2(q.position)}
                </span>
                <p>{q.text}</p>
                <small>{t.gotRight}</small>
              </div>
            </Extreme>
          ))}
        </Extremes>
      )}
      {/* How the fans split on each promo: what its sponsor asked. */}
      {promos.map((promo, i) => {
        const shares = answerShares(promo.counts);
        return (
          <Card key={i}>
            <AnswersHead>
              <h2>{promo.text}</h2>
              <span>{t.promoAnswers(promo.sponsorName)}</span>
            </AnswersHead>
            <Answers>
              {promo.options.map((option, o) => (
                <li key={o}>
                  <span>{optionLetter(o)}</span>
                  <p>{option}</p>
                  <div aria-hidden>
                    <i style={{ width: `${shares[o]}%` }} />
                  </div>
                  <strong>{shares[o]}%</strong>
                </li>
              ))}
            </Answers>
          </Card>
        );
      })}
      <Card>
        <AnswersHead>
          <h2>{t.rightAnswers(game.opponent)}</h2>
          <span>{t.players(game.played, count(game.played))}</span>
        </AnswersHead>
        {!questions && <Note role="status">{t.loadingQuestions}</Note>}
        {questions?.length === 0 && <Note>{t.noQuestions}</Note>}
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
      <Hint>{t.reword}</Hint>
    </>
  );
}

export default function AdminAnalytics() {
  const { admin } = useT();
  const t = admin.analytics;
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
      avgRight: played && questions ? `${formatDecimal(right / played)} / ${Math.round(questions / games.length)}` : "—",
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
          <Eyebrow>{data && admin.gameCount(games.length)}</Eyebrow>
          <Title>{t.title}</Title>
        </Heading>
        <Filters>
          {tab === 2 && picked ? (
            <GamePicker aria-label={t.game} value={picked.gameId} onChange={(e) => setGameId(e.target.value)}>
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
                {rangeLabel(from, to, t.pickDates)}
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
                  <TextField size="small" type="date" label={t.from} value={from} onChange={(e) => setFrom(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  <TextField size="small" type="date" label={t.to} value={to} onChange={(e) => setTo(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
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
                        {t[p.label]}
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
            aria-label={t.view}
          >
            <Tab label={t.byGame} />
            <Tab label={t.byDate} />
            <Tab label={t.byQuestion} />
            <Tab label={t.byPeople} />
          </PillTabs>
        </Filters>
      </Head>

      {error && <Alert severity="error">{error}</Alert>}
      {data?.truncated && (
        <Alert severity="info">{t.truncated}</Alert>
      )}

      {tab === 0 && (data || !error) && (
        <Card>
          {!data && <Note role="status">{t.loadingGames}</Note>}
          {data && games.length === 0 && <Note>{t.noGames}</Note>}
          {games.length > 0 && (
            <>
              <Table>
                <thead>
                  <tr>
                    <th scope="col">{t.game}</th>
                    <th scope="col">{t.colDate}</th>
                    <th scope="col">{t.colPlayed}</th>
                    <th scope="col">{t.colEngagement}</th>
                    <th scope="col">{t.colSignedUp}</th>
                    <th scope="col">{t.colAvgRight}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((g) => (
                    <tr key={g.gameId}>
                      <td>vs {g.opponent}</td>
                      <td>{dayLabel(g.startsAt, true)}</td>
                      <td>{count(g.played)}</td>
                      <td>
                        <Label>{t.colEngagement}</Label>
                        {g.attendance ? (
                          engagement(g.played, g.attendance)
                        ) : (
                          <>
                            –<AddLink to={`/admin/games/${g.gameId}`}>{t.addAttendance}</AddLink>
                          </>
                        )}
                      </td>
                      <td>
                        <Label>{t.colSignedUp}</Label>
                        {count(g.signedUp)}
                      </td>
                      <td>
                        <Label>{t.colAvgRight}</Label>
                        {avgRight(g)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td>{t.total}</td>
                    <td />
                    <td>{count(totals.played)}</td>
                    <td>
                      <Label>{t.colEngagement}</Label>
                      {totals.engagement ?? "–"}
                      {totals.engagement && <Sub>{t.countedOf(totals.counted, games.length)}</Sub>}
                    </td>
                    <td>
                      <Label>{t.colSignedUp}</Label>
                      {count(totals.signedUp)}
                    </td>
                    <td>
                      <Label>{t.colAvgRight}</Label>
                      {totals.avgRight}
                    </td>
                  </tr>
                </tfoot>
              </Table>
              {pages > 1 && (
                <Foot>
                  <p>
                    {t.showing((shownPage - 1) * PER_PAGE + 1, (shownPage - 1) * PER_PAGE + rows.length, games.length)}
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
              <h2>{t.playersPerGame}</h2>
              {first?.startsAt && last?.startsAt && <span>{monthFormat().formatRange(first.startsAt, last.startsAt)}</span>}
            </ChartHead>
            {!data && <Note role="status">{t.loadingGames}</Note>}
            {data && games.length === 0 && <Note>{t.noGames}</Note>}
            {games.length > 0 && (
              <ChartScroll ref={showNewest} tabIndex={0} role="region" aria-label={t.playersPerGame}>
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
              <dt>{t.averagePerGame}</dt>
              <dd>{games.length ? count(Math.round(totals.played / games.length)) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>{t.sinceFirst}</dt>
              <dd>
                {first && last && first.played
                  ? `${last.played >= first.played ? "+" : ""}${Math.round(((last.played - first.played) / first.played) * 100)}%`
                  : "—"}
              </dd>
            </Figure>
            <Figure>
              <dt>{t.bestNight}</dt>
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
              <dt>{t.colPlayed}</dt>
              <dd>{data ? count(totals.played) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>{t.colSignedUp}</dt>
              <dd>{data ? count(totals.signedUp) : "—"}</dd>
            </Figure>
            <Figure>
              <dt>{t.cameBack}</dt>
              <dd>{data ? count(data.cameBack) : "—"}</dd>
            </Figure>
          </Totals>
          <NoteRow>
            <Hint>{t.peopleHint}</Hint>
            <FansLink to="/admin/fans">{t.seeEveryFan}</FansLink>
          </NoteRow>
        </>
      )}
    </AnalyticsPage>
  );
}
