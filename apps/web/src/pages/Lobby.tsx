import { GlobalStyles, Typography } from "@mui/material";
import { START_DELAY_MS, type Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { GameTimer } from "../components/GameTimer";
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
  // Promo warm-ups are not counted: they give no points.
  const questions = schedule?.questions.filter((q) => q.kind === "quiz").length;
  const startsAt = state.nextBoundaryAt;

  return (
    <Root>
      <GlobalStyles styles={{ body: background }} />
      <Badge aria-hidden>✓</Badge>
      <Typography variant="h1">You're in, {state.me.nickname}.</Typography>

      {startsAt !== null ? (
        <div>
          <Label>Quiz starts in</Label>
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
          <Label>Quiz starts soon</Label>
          <Ready>Get ready.</Ready>
        </div>
      )}

      <Stats>
        <div>
          <Value>{state.players}</Value>
          <Label>Players in</Label>
        </div>
        {!!questions && (
          <div>
            <Value>{questions}</Value>
            <Label>Questions</Label>
          </div>
        )}
      </Stats>

      <Note>Keep this tab open. Eyes on the big screen.</Note>
    </Root>
  );
}
