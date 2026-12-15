import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Alert, Button } from "@mui/material";
import { Play } from "lucide-react";
import { COUNTDOWN_MS, hasCountdownStarted } from "@rp/shared";
import { listGames, startGameNow } from "../../api/admin";
import type { AdminGameSummary, GamesOverview } from "../../api/admin";
import chevronDown from "../../assets/icons/chevron-down.svg";
import clock from "../../assets/icons/clock.svg";
import clockSmall from "../../assets/icons/clock-small.svg";
import copyIcon from "../../assets/icons/copy.svg";
import playCircle from "../../assets/icons/play-circle.svg";
import { useAuth } from "../../auth/useAuth";
import { Toast } from "../../components/Toast.styles";
import { describeAdminError } from "../../lib/adminErrors";
import { formatTime } from "../../lib/datetime";
import { dayParts, formatDuration, gameName, pad2 } from "../../lib/format";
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

const STEPS = [
  {
    title: "Create a game",
    text: "Press “Create a game”, add the match details and pick the questions.",
  },
  {
    title: "Put it on the big screen",
    text: "Copy the big screen link and open it in the browser that feeds the stadium screen. No big screen? Share the game PIN so fans can join.",
  },
  {
    title: "Start the countdown",
    text: "Press “Start the countdown” to open the game with a 3-minute countdown. Scheduled games start on their own.",
  },
];

function readStepsHidden(): boolean {
  try {
    return localStorage.getItem(STEPS_HIDDEN_KEY) === "1";
  } catch {
    return false; // storage is blocked
  }
}

function HowItWorks() {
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
        <h2>How it works</h2>
        <StepsToggle
          type="button"
          onClick={toggle}
          aria-expanded={!hidden}
          aria-controls="how-it-works-steps"
        >
          {hidden ? "Show steps" : "Hide steps"}
          <img src={chevronDown} alt="" width={12} height={12} />
        </StepsToggle>
      </StepsHead>
      {!hidden && (
        <StepList id="how-it-works-steps" role="list">
          {STEPS.map((step, i) => (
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
  const name = gameName(game);
  const { weekday, day, month } = dayParts(game.date);
  const startsAt = game.startsAt;
  const draft = game.status === "draft";
  // The countdown has begun or the quiz is on: the game is no longer edited or started from here.
  const running =
    !draft && (game.status === "live" || hasCountdownStarted(startsAt, now));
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
      ? { icon: playCircle, title: "Live now" }
      : { icon: clock, title: "Countdown running" };
  } else if (startsAt === null) {
    mode = { icon: playCircle, title: "Manual start", note: "You press start when ready" };
  } else {
    mode = { icon: clock, title: "Scheduled start" };
  }

  const meta =
    game.questionCount === null || game.durationMs === null
      ? "Not published yet"
      : `${game.questionCount} ${game.questionCount === 1 ? "question" : "questions"} · about ${formatDuration(game.durationMs)}`;

  let actions: ReactNode;
  if (draft) {
    actions = (
      <ActionButton
        component={Link}
        to={href}
        variant={variant}
        aria-label={`Continue setup of ${name}`}
      >
        Continue setup
      </ActionButton>
    );
  } else if (running) {
    actions = (
      <ActionButton
        component={Link}
        to={href}
        variant={variant}
        aria-label={`Open ${name}`}
      >
        Open game
      </ActionButton>
    );
  } else {
    actions = (
      <>
        <TextLink to={`/admin/games/${game.id}/edit`} aria-label={`Edit ${name}`}>
          Edit
        </TextLink>
        {startsAt === null ? (
          <ActionButton
            variant={variant}
            disabled={busy}
            onClick={() => onStart(game)}
            aria-label={`Start the countdown for ${name}`}
          >
            <Play size={15} fill="currentColor" strokeWidth={0} />
            Start the countdown
          </ActionButton>
        ) : (
          <Scheduled>
            <Pill>
              <img src={clockSmall} alt="" width={15} height={15} />
              Starts automatically at {formatTime(startsAt - COUNTDOWN_MS)}
            </Pill>
            <TextButton
              type="button"
              disabled={busy}
              onClick={() => onStart(game)}
              aria-label={`Start ${name} now instead`}
            >
              Start now instead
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
            onClick={() => onCopy(game.code, "Game PIN")}
            aria-label={`Copy game PIN ${pin}`}
          >
            <span>Game PIN</span>
            <strong>{pin}</strong>
            <img src={copyIcon} alt="" width={14} height={14} />
          </Chip>
          <Chip
            type="button"
            onClick={() => onCopy(`${window.location.origin}${screenPath}`, "Big screen link")}
            aria-label="Copy the big screen link"
          >
            <span>Big screen</span>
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
  const name = gameName(game);
  const { weekday, day, month } = dayParts(game.date);
  const ended = game.status === "ended";
  const link = ended ? "Results" : "Open";

  return (
    <PastItem>
      <h3>{name}</h3>
      <PastDate>
        {weekday} {day} {month}
      </PastDate>
      <PastPlayed>
        {!ended ? "Cancelled" : game.played !== null && `${game.played} played`}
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
    if (
      !window.confirm(
        "Start the 3-minute countdown now? Players and the big screen will see it.",
      )
    ) {
      return;
    }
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
      setToast({ open: true, text: `${what} copied` });
    } catch {
      setToast({ open: true, text: "Could not copy to the clipboard" });
    }
  }

  const upcoming = data?.upcoming ?? [];
  const previous = data?.previous ?? [];

  return (
    <Page>
      <Head>
        <Title>{firstName ? `Welcome back, ${firstName}.` : "Welcome back."}</Title>
        <CreateButton component={Link} to="/admin/games/new" variant="contained">
          <span aria-hidden>+</span>
          Create a game
        </CreateButton>
      </Head>

      <HowItWorks />

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              Try again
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
              <h2>Upcoming · {upcoming.length}</h2>
            </CardHead>
            {upcoming.length === 0 ? (
              <Note>No games coming up. Press “Create a game” to plan one.</Note>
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
                <h2>Previous · {data.previousTotal}</h2>
                <HeadLink to="/admin/analytics">All results in Analytics</HeadLink>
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
        !error && <Note role="status">Loading games…</Note>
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
