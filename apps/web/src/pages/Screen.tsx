import { useParams } from "react-router-dom";
import { fetchScreenState } from "../api/game";
import type { ScreenState } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { ScreenFrame } from "../components/ScreenFrame";
import { useGameState } from "../hooks/useGameState";
import { screenWake, useScreenStep } from "../hooks/useScreenStep";
import { formatPoints } from "../lib/format";
import {
  COUNTDOWN_MS,
  QUESTION_TIME_S,
  nextPollDelay,
} from "@rp/shared";
import { ScreenGameOver, ScreenReveal } from "./ScreenSteps";

import {
  Answers,
  Headline,
  Intro,
  Join,
  Label,
  Lobby,
  LobbyInfo,
  Pin,
  QrCard,
  QuestionBody,
  QuestionHead,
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
  return nextPollDelay(state, state.serverNow, screenRandom);
}

export default function Screen() {
  // The screen opens with an unguessable token, not the join code.
  const { token = "" } = useParams();
  const { state, error, schedule, pollNow } = useGameState(
    (opts) => fetchScreenState(token, opts),
    [token],
    screenDelay,
    screenWake,
  );
  const step = useScreenStep(state, schedule, pollNow);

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
              {/* TODO: QR-code (qrcode.react → <QRCodeSVG value={joinUrl} />) */}
              <QrCard>{joinUrl}</QrCard>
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
          <QuestionBody>
            <QuestionHead>
              <div>
                <Label>
                  Question {phase.index + 1} of {state.questionCount}
                </Label>
                <Headline>{state.question?.text}</Headline>
              </div>
              {state.nextBoundaryAt !== null && (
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
              )}
            </QuestionHead>
            <Answers>
              {state.question?.options.map((option, i) => (
                <li key={i} data-key={String.fromCharCode(65 + i)}>
                  {option}
                </li>
              ))}
            </Answers>
          </QuestionBody>
        </ScreenFrame>
      );
    case "pause":
      // The first 10 s of a pause show the right answer, the rest the top 5.
      if (step?.type === "reveal") return <ScreenReveal state={state} />;
      return (
        <ScreenFrame meta={`${state.players} playing`}>
          <TopBody>
            <Label>
              After question {phase.index + 1} of {state.questionCount}
            </Label>
            <Headline>Current top 5</Headline>
            <Rows>
              {state.top.map((row) => (
                <li key={row.rank}>
                  <span>{String(row.rank).padStart(2, "0")}</span>
                  <span>{row.nickname}</span>
                  <span>{formatPoints(row.score)}</span>
                </li>
              ))}
            </Rows>
          </TopBody>
        </ScreenFrame>
      );
    case "final":
      return <ScreenGameOver step={step} top={state.top} />;
  }
}
