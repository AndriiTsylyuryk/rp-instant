import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Alert, Button } from "@mui/material";
import { Play } from "lucide-react";
import { isStarting, START_DELAY_MS } from "@rp/shared";
import { listGames, startGameNow } from "../../api/admin";
import type { AdminGameSummary, GamesOverview } from "../../api/admin";
import chevronDown from "../../assets/icons/chevron-down.svg";
import clock from "../../assets/icons/clock.svg";
import clockSmall from "../../assets/icons/clock-small.svg";
import copyIcon from "../../assets/icons/copy.svg";
import playCircle from "../../assets/icons/play-circle.svg";
import { useAuth } from "../../auth/useAuth";
import { Toast } from "../../components/Toast.styles";
import { useT } from "../../i18n";
import { describeAdminError } from "../../lib/adminErrors";
import { formatTime } from "../../lib/datetime";
import { dayLabel, dayParts, formatDuration, gameName, pad2 } from "../../lib/format";
import {
  ActionButton,
  Actions,
  Card,
  CardHead,
  Chip,
  CreateButton,
  DateBlock,
  Game,
  GameLink,
  Head,
  HeadLink,
  Item,
  List,
  Mode,
  Note,
  Page,
  PastDate,
  PastItem,
  PastLink,
  PastPlayed,
  Pill,
  Scheduled,
  Share,
  StepList,
  Steps,
  StepsHead,
  StepsToggle,
  TextButton,
  TextLink,
  Title,
} from "./AdminGames.styles";

/** Set while the manager has folded the "How it works" steps away. */
const STEPS_HIDDEN_KEY = "rp-instant:hide-steps";

function readStepsHidden(): boolean {
  try {
    return localStorage.getItem(STEPS_HIDDEN_KEY) === "1";
  } catch {
    return false; // storage is blocked
  }
}

function HowItWorks() {
  const t = useT().admin.dashboard;
  const [hidden, setHidden] = useState(readStepsHidden);

  function toggle() {
    const next = !hidden;
    setHidden(next);
    try {
      if (next) localStorage.setItem(STEPS_HIDDEN_KEY, "1");
      else localStorage.removeItem(STEPS_HIDDEN_KEY);
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  }

  return (
    <Steps>
      <StepsHead>
        <h2>{t.howItWorks}</h2>
        <StepsToggle
          type="button"
          onClick={toggle}
          aria-expanded={!hidden}
          aria-controls="how-it-works-steps"
        >
          {hidden ? t.showSteps : t.hideSteps}
          <img src={chevronDown} alt="" width={12} height={12} />
        </StepsToggle>
      </StepsHead>
      {!hidden && (
        <StepList id="how-it-works-steps" role="list">
          {t.steps.map((step, i) => (
            <li key={step.title}>
              <b>{pad2(i + 1)}</b>
              <div>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </StepList>
      )}
    </Steps>
  );
}

type UpcomingProps = {
  game: AdminGameSummary;
  /** The first game of the list: the one to play next. */
  next: boolean;
  now: number;
  busy: boolean;
  onStart: (game: AdminGameSummary) => void;
  onCopy: (text: string, what: string) => void;
};

function UpcomingItem({ game, next, now, busy, onStart, onCopy }: UpcomingProps) {
  const { admin } = useT();
  const t = admin.dashboard;
  const name = gameName(game);
  const { weekday, day, month } = dayParts(game.date);
  const startsAt = game.startsAt;
  const draft = game.status === "draft";
  // The game is starting or on: it is no longer edited or started from here.
  const running = !draft && (game.status === "live" || isStarting(startsAt, now));
  const live =
    running && (game.status === "live" || (startsAt !== null && startsAt <= now));
  const variant = next ? "contained" : "outlined";
  const pin = `${game.code.slice(0, 3)} ${game.code.slice(3)}`;
  const screenPath = `/screen/${game.screenToken}`;
  // A click on the card opens this: a draft goes on in the wizard, the rest open the game page.
  const href = draft ? `/admin/games/${game.id}/edit?step=2` : `/admin/games/${game.id}`;

  let mode: { icon: string; title: string; note?: string };
  if (running) {
    mode = live
      ? { icon: playCircle, title: t.liveNow }
      : { icon: clock, title: t.starting };
  } else if (startsAt === null) {
    mode = { icon: playCircle, title: t.manualStart, note: t.manualNote };
  } else {
    mode = { icon: clock, title: t.scheduledStart };
  }

  const meta =
    game.questionCount === null || game.durationMs === null
      ? t.notPublished
      : `${admin.questionCount(game.questionCount)} · ${admin.about(formatDuration(game.durationMs))}`;

  let actions: ReactNode;
  if (draft) {
    actions = (
      <ActionButton
        component={Link}
        to={href}
        variant={variant}
        aria-label={t.continueSetupOf(name)}
      >
        {t.continueSetup}
      </ActionButton>
    );
  } else if (running) {
    actions = (
      <ActionButton
        component={Link}
        to={href}
        variant={variant}
        aria-label={t.openOf(name)}
      >
        {t.openGame}
      </ActionButton>
    );
  } else {
    actions = (
      <>
        <TextLink to={`/admin/games/${game.id}/edit`} aria-label={t.editOf(name)}>
          {t.edit}
        </TextLink>
        {startsAt === null ? (
          <ActionButton
            variant={variant}
            disabled={busy}
            onClick={() => onStart(game)}
            aria-label={t.startOf(name)}
          >
            <Play size={15} fill="currentColor" strokeWidth={0} />
            {t.start}
          </ActionButton>
        ) : (
          <Scheduled>
            <Pill>
              <img src={clockSmall} alt="" width={15} height={15} />
              {t.startsAutomatically(formatTime(startsAt))}
            </Pill>
            <TextButton
              type="button"
              disabled={busy}
              onClick={() => onStart(game)}
              aria-label={t.startNowInsteadOf(name)}
            >
              {t.startNowInstead}
            </TextButton>
          </Scheduled>
        )}
      </>
    );
  }

  return (
    <Item data-next={next || undefined}>
      <DateBlock data-next={next || undefined}>
        <span>{weekday}</span>
        <strong>{day}</strong>
        <span>{month}</span>
      </DateBlock>
      <Game>
        <h3>
          <GameLink to={href}>{name}</GameLink>
        </h3>
        <p>{meta}</p>
      </Game>
      <Mode>
        <img src={mode.icon} alt="" width={18} height={18} />
        <div>
          <strong>{mode.title}</strong>
          {mode.note && <span>{mode.note}</span>}
        </div>
      </Mode>
      <Actions>{actions}</Actions>
      {game.code && (
        <Share>
          <Chip
            type="button"
            onClick={() => onCopy(game.code, admin.gamePin)}
            aria-label={t.copyPin(pin)}
          >
            <span>{admin.gamePin}</span>
            <strong>{pin}</strong>
            <img src={copyIcon} alt="" width={14} height={14} />
          </Chip>
          <Chip
            type="button"
            onClick={() => onCopy(`${window.location.origin}${screenPath}`, t.bigScreenLink)}
            aria-label={t.copyScreenLink}
          >
            <span>{admin.bigScreen}</span>
            <strong>
              {window.location.host}
              {screenPath}
            </strong>
            <img src={copyIcon} alt="" width={14} height={14} />
          </Chip>
        </Share>
      )}
    </Item>
  );
}

function PreviousItem({ game }: { game: AdminGameSummary }) {
  const t = useT().admin.dashboard;
  const name = gameName(game);
  const ended = game.status === "ended";
  const link = ended ? t.results : t.open;

  return (
    <PastItem>
      <h3>{name}</h3>
      <PastDate>{dayLabel(game.date, true)}</PastDate>
      <PastPlayed>
        {!ended ? t.cancelled : game.played !== null && t.played(game.played)}
      </PastPlayed>
      <PastLink to={`/admin/games/${game.id}`} aria-label={`${link}: ${name}`}>
        {link}
      </PastLink>
    </PastItem>
  );
}

/**
 * The manager's start page: the games still to be played, each with its PIN and big screen
 * link and the way to start it, then the last finished ones.
 */
export default function AdminGames() {
  const { viewer } = useAuth();
  const { admin } = useT();
  const t = admin.dashboard;
  const firstName = (viewer?.kind === "manager" ? viewer.manager.name : "").split(" ")[0];
  const [data, setData] = useState<GamesOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState({ open: false, text: "" });
  // Taken on each load, so render stays pure.
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      setData(await listGames());
      setNow(Date.now());
      setError(null);
    } catch (err) {
      setError(describeAdminError(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function start(game: AdminGameSummary) {
    if (!window.confirm(admin.startConfirm(START_DELAY_MS / 1000))) return;
    setBusyId(game.id);
    setError(null);
    try {
      await startGameNow(game.id);
      await load();
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setToast({ open: true, text: admin.copied(what) });
    } catch {
      setToast({ open: true, text: admin.copyFailed });
    }
  }

  const upcoming = data?.upcoming ?? [];
  const previous = data?.previous ?? [];

  return (
    <Page>
      <Head>
        <Title>{t.welcomeBack(firstName)}</Title>
        <CreateButton component={Link} to="/admin/games/new" variant="contained">
          <span aria-hidden>+</span>
          {t.createGame}
        </CreateButton>
      </Head>

      <HowItWorks />

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              {admin.tryAgain}
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {data ? (
        <>
          <Card>
            <CardHead>
              <h2>{t.upcoming(upcoming.length)}</h2>
            </CardHead>
            {upcoming.length === 0 ? (
              <Note>{t.noUpcoming}</Note>
            ) : (
              <List role="list">
                {upcoming.map((game, i) => (
                  <UpcomingItem
                    key={game.id}
                    game={game}
                    next={i === 0}
                    now={now}
                    busy={busyId === game.id}
                    onStart={start}
                    onCopy={copy}
                  />
                ))}
              </List>
            )}
          </Card>

          {previous.length > 0 && (
            <Card>
              <CardHead>
                <h2>{t.previous(data.previousTotal)}</h2>
                <HeadLink to="/admin/analytics">{t.allResults}</HeadLink>
              </CardHead>
              <List role="list">
                {previous.map((game) => (
                  <PreviousItem key={game.id} game={game} />
                ))}
              </List>
            </Card>
          )}
        </>
      ) : (
        !error && <Note role="status">{t.loading}</Note>
      )}

      <Toast
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        message={toast.text}
      />
    </Page>
  );
}
