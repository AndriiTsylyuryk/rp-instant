import { QRCodeSVG } from "qrcode.react";
import { useParams } from "react-router-dom";
import type { ScreenState } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { RankRows } from "../components/RankRows";
import { ScreenFrame } from "../components/ScreenFrame";
import { ScreenQuestion } from "../components/ScreenQuestion";
import { useGameSocket } from "../hooks/useGameSocket";
import { FixedLang, useT } from "../i18n";
import { screenStepOf, screenWake } from "../lib/screenTimeline";
import { colors } from "../theme/theme";
import { QUESTION_TIME_S, quizNumber, START_DELAY_MS } from "@rp/shared";
import { ScreenGameOver, ScreenReveal } from "./ScreenSteps";

import {
  Countdown,
  Headline,
  Join,
  Label,
  Lobby,
  LobbyInfo,
  Pin,
  QrCard,
  Rows,
  TopBody,
} from "./Screen.styles";

const LIME = "#c8f24d";

export default function Screen() {
  // The screen opens with an unguessable token, not the join code.
  const { token = "" } = useParams();
  const { state, error } = useGameSocket<ScreenState>(token, screenWake);
  return (
    // The whole venue reads one language: the club's, set in Settings. Until the game loads, this device's.
    <FixedLang.Provider value={state?.game.locale ?? null}>
      <ScreenView state={state} error={error} />
    </FixedLang.Provider>
  );
}

function ScreenView({ state, error }: { state: ScreenState | null; error: unknown }) {
  const t = useT();
  const step = state ? screenStepOf(state, state.game.schedule) : null;

  if (error && !state)
    return (
      <ScreenFrame>
        <h1>{t.screen.notFound}</h1>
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
    case "lobby":
      // Fans can join from the moment the game is published. The ring counts down to a set
      // start; a game started by hand has none until the manager presses start.
      return (
        <ScreenFrame meta={t.screen.playing(state.players)}>
          <Lobby>
            <LobbyInfo>
              <div>
                <Headline>{state.game.title}</Headline>
                <h2>
                  {state.homeTeam} vs {state.opponent}
                </h2>
              </div>
              {state.nextBoundaryAt !== null && (
                <Countdown>
                  <GameTimer
                    key={`lobby:${state.nextBoundaryAt}`}
                    targetAt={state.nextBoundaryAt}
                    serverNow={state.serverNow}
                    totalSeconds={START_DELAY_MS / 1000}
                    size={220}
                    strokeWidth={5}
                    color={LIME}
                    clock
                  />
                </Countdown>
              )}
              <div>
                <Label>{t.join.pin}</Label>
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
                  title={t.screen.qrTitle}
                />
              </QrCard>
              <div>
                <Label>{t.screen.orGoTo}</Label>
                <strong>{window.location.host}/join</strong>
              </div>
            </Join>
          </Lobby>
        </ScreenFrame>
      );
    case "question":
      return (
        <ScreenFrame sponsor={state.question?.sponsor}>
          <ScreenQuestion
            schedule={state.game.schedule}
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
        <ScreenFrame meta={t.screen.playing(state.players)}>
          <TopBody>
            <Label>
              {t.screen.afterQuestion(
                quizNumber(state.game.schedule, phase.index),
                state.questionCount,
              )}
            </Label>
            <Headline>{t.screen.top5}</Headline>
            <RankRows rows={state.top} List={Rows} />
          </TopBody>
        </ScreenFrame>
      );
    case "final":
      return <ScreenGameOver step={step} top={state.top} />;
  }
}
