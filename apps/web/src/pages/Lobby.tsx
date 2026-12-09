import { GlobalStyles, Typography } from "@mui/material";
import { STARTING_BUFFER_MS, type Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import {
  Badge,
  Label,
  Note,
  Root,
  Stats,
  Value,
  background,
} from "./Lobby.styles";

type Props = {
  state: PlayStateResponse;
  schedule: Schedule | null;
};

/** The wait between joining and the first question. */
export function Lobby({ state, schedule }: Props) {
  // Promo warm-ups are not counted: they give no points.
  const questions = schedule?.questions.filter((q) => q.kind === "quiz").length;
  // One countdown to the first question, through the buffer after the lobby.
  const inLobby =
    typeof state.phase !== "string" && state.phase.type === "lobby";
  const startsAt =
    state.nextBoundaryAt === null
      ? null
      : state.nextBoundaryAt + (inLobby ? STARTING_BUFFER_MS : 0);

  return (
    <Root>
      <GlobalStyles styles={{ body: background }} />
      <Badge aria-hidden>✓</Badge>
      <Typography variant="h1">You're in, {state.me.nickname}.</Typography>

      {startsAt !== null && (
        <div>
          <Label>Quiz starts in</Label>
          <GameTimer
            key={`lobby:${startsAt}`}
            targetAt={startsAt}
            serverNow={state.serverNow}
            totalSeconds={(state.game.lobbyMinutes ?? 0) * 60}
            size={260}
            clock
            strokeWidth={0}
          />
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
