import { QRCodeSVG } from "qrcode.react";
import { useParams } from "react-router-dom";
import { fetchScreenState } from "../api/game";
import type { ScreenState } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { RankRows } from "../components/RankRows";
import { ScreenFrame } from "../components/ScreenFrame";
import { ScreenQuestion } from "../components/ScreenQuestion";
import { useGameState } from "../hooks/useGameState";
import { screenStepOf, screenWake } from "../lib/screenTimeline";
import { colors } from "../theme/theme";
import {
  COUNTDOWN_MS,
  QUESTION_TIME_S,
  screenPollDelay,
} from "@rp/shared";
import { ScreenGameOver, ScreenReveal } from "./ScreenSteps";

import {
  Headline,
  Intro,
  Join,
  Label,
  Lobby,
  LobbyInfo,
  Pin,
  QrCard,
  Rows,
  Stadium,
  StartsIn,
  TopBody,
} from "./Screen.styles";

const LIME = "#c8f24d";

// One screen per game, so no need to spread polls like for 2000 phones: the top 5
// and the answer counts show up within ~0.5 s of a phase change, not up to 4 s.
const screenRandom = () => Math.random() * 0.12;

function screenDelay(state: ScreenState): number | null {
  if (state.phase === "ended") return null;
  return screenPollDelay(state, state.serverNow, screenRandom);
}

export default function Screen() {
  // The screen opens with an unguessable token, not the join code.
  const { token = "" } = useParams();
  const { state, error, schedule } = useGameState(
    (opts) => fetchScreenState(token, opts),
    [token],
    screenDelay,
    screenWake,
  );
  const step = state ? screenStepOf(state, schedule) : null;

  if (error && !state)
    return (
      <ScreenFrame>
        <h1>Game not found</h1>
      </ScreenFrame>
    );
  if (!state)
    return (
      <ScreenFrame>
        <h1>…</h1>
      </ScreenFrame>
    );

  const { phase } = state;
  const joinUrl = `${window.location.origin}/join?code=${state.joinCode}`;

  if (typeof phase === "string") {
    return <ScreenGameOver step={step} top={state.top} />;
  }

  switch (phase.type) {
    case "lobby": {
      const { startsAt } = state.game;
      // Basic game info until the countdown starts (at a set time, or when the manager starts it).
      if (startsAt === null || state.serverNow < startsAt - COUNTDOWN_MS) {
        return (
          <ScreenFrame>
            <Intro>
              {state.stadium && <Stadium>{state.stadium}</Stadium>}
              <h1>{state.game.title}</h1>
              <h2>
                {state.homeTeam} vs {state.opponent}
              </h2>
              <hr />
              <p>Have your phone ready.</p>
              <p>You can join as soon as the countdown starts.</p>
            </Intro>
          </ScreenFrame>
        );
      }
      return (
        <ScreenFrame meta={`${state.players} playing`}>
          <Lobby>
            <LobbyInfo>
              <Headline>{state.game.title}</Headline>
              {state.nextBoundaryAt !== null && (
                <StartsIn>
                  <p>Starts in</p>
                  <GameTimer
                    key={`lobby:${state.nextBoundaryAt}`}
                    targetAt={state.nextBoundaryAt}
                    serverNow={state.serverNow}
                    totalSeconds={COUNTDOWN_MS / 1000}
                    size={190}
                    strokeWidth={6}
                    color={LIME}
                    clock
                  />
                </StartsIn>
              )}
              <hr />
              <div>
                <Label>Game PIN</Label>
                <Pin>
                  {state.joinCode.slice(0, 3)} {state.joinCode.slice(3)}
                </Pin>
              </div>
            </LobbyInfo>
            <Join>
              <QrCard>
                <QRCodeSVG
                  value={joinUrl}
                  size={490}
                  level="M"
                  marginSize={4}
                  fgColor={colors.ink}
                  bgColor={colors.white}
                  title="QR code to join the game"
                />
              </QrCard>
              <div>
                <Label>Or go to</Label>
                <strong>{window.location.host}/join</strong>
              </div>
            </Join>
          </Lobby>
        </ScreenFrame>
      );
    }
    case "question":
      return (
        <ScreenFrame>
          <ScreenQuestion
            index={phase.index}
            count={state.questionCount}
            question={state.question}
            aside={
              state.nextBoundaryAt !== null && (
                <GameTimer
                  key={`q:${phase.index}`}
                  targetAt={state.nextBoundaryAt}
                  serverNow={state.serverNow}
                  totalSeconds={QUESTION_TIME_S}
                  size={140}
                  strokeWidth={4}
                  color={LIME}
                  urgency
                />
              )
            }
          />
        </ScreenFrame>
      );
    case "pause":
      // The first 10 s of a pause show the right answer, the rest the top 5.
      if (step?.type === "reveal") return <ScreenReveal state={state} index={phase.index} />;
      return (
        <ScreenFrame meta={`${state.players} playing`}>
          <TopBody>
            <Label>
              After question {phase.index + 1} of {state.questionCount}
            </Label>
            <Headline>Current top 5</Headline>
            <RankRows rows={state.top} List={Rows} />
          </TopBody>
        </ScreenFrame>
      );
    case "final":
      return <ScreenGameOver step={step} top={state.top} />;
  }
}
