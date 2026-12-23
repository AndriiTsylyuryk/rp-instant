import { GlobalStyles, Typography } from "@mui/material";
import { START_DELAY_MS, type Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { useT } from "../i18n";
import {
  Badge,
  Label,
  Note,
  Ready,
  Root,
  Stats,
  Value,
  background,
} from "./Lobby.styles";

type Props = {
  state: PlayStateResponse;
  schedule: Schedule | null;
};

/** The wait between joining and the first question: a countdown to a set start, or "get ready". */
export function Lobby({ state, schedule }: Props) {
  const t = useT();
  // Promo warm-ups are not counted: they give no points.
  const questions = schedule?.questions.filter((q) => q.kind === "quiz").length;
  const startsAt = state.nextBoundaryAt;

  return (
    <Root>
      <GlobalStyles styles={{ body: background }} />
      <Badge aria-hidden>✓</Badge>
      <Typography variant="h1">{t.lobby.youreIn(state.me.nickname)}</Typography>

      {startsAt !== null ? (
        <div>
          <Label>{t.lobby.startsIn}</Label>
          <GameTimer
            key={`lobby:${startsAt}`}
            targetAt={startsAt}
            serverNow={state.serverNow}
            totalSeconds={START_DELAY_MS / 1000}
            size={260}
            clock
            strokeWidth={0}
          />
        </div>
      ) : (
        // The club starts this game by hand: no time to count down to yet.
        <div>
          <Label>{t.lobby.startsSoon}</Label>
          <Ready>{t.lobby.getReady}</Ready>
        </div>
      )}

      <Stats>
        <div>
          <Value>{state.players}</Value>
          <Label>{t.lobby.playersIn}</Label>
        </div>
        {!!questions && (
          <div>
            <Value>{questions}</Value>
            <Label>{t.lobby.questions}</Label>
          </div>
        )}
      </Stats>

      <Note>{t.lobby.note}</Note>
    </Root>
  );
}
