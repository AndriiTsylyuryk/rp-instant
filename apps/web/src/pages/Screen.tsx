import { useParams } from "react-router-dom";
import { fetchScreenState } from "../api/game";
import type { ScreenState } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { useGameState } from "../hooks/useGameState";
import {
  COUNTDOWN_MS,
  QUESTION_TIME_S,
  nextPollDelay,
} from "@rp/shared";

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
  const { state, error } = useGameState(
    (opts) => fetchScreenState(token, opts),
    [token],
    screenDelay,
  );

  if (error && !state) return <h1>Game not found</h1>;
  if (!state) return <h1>…</h1>;

  const { phase } = state;
  const joinUrl = `${window.location.origin}/join?code=${state.joinCode}`;

  if (typeof phase === "string") {
    return (
      <div>
        <h1>Winner</h1>
        {/* TODO BE: public GET /game/results?code= with final_top */}
      </div>
    );
  }

  switch (phase.type) {
    case "lobby": {
      const { startsAt } = state.game;
      // Basic game info until the countdown starts (at a set time, or when the manager starts it).
      if (startsAt === null || state.serverNow < startsAt - COUNTDOWN_MS) {
        return (
          <div>
            {state.stadium && <p>{state.stadium}</p>}
            <h1>{state.game.title}</h1>
            <h2>
              {state.homeTeam} vs {state.opponent}
            </h2>
            <p>Have your phone ready.</p>
            <p>You can join as soon as the countdown starts.</p>
          </div>
        );
      }
      return (
        <div>
          <h1>{state.game.title}</h1>
          <p>Code: {state.joinCode}</p>
          <p>{joinUrl}</p>
          {/* TODO: QR-code (qrcode.react → <QRCodeSVG value={joinUrl} />) */}
          <p>Players: {state.players}</p>
          {state.nextBoundaryAt !== null && (
            <GameTimer
              key={`lobby:${state.nextBoundaryAt}`}
              targetAt={state.nextBoundaryAt}
              serverNow={state.serverNow}
              totalSeconds={COUNTDOWN_MS / 1000}
              size={240}
              clock
            />
          )}
        </div>
      );
    }
    case "question":
      return (
        <div>
          {state.nextBoundaryAt !== null && (
            <GameTimer
              key={`q:${phase.index}`}
              targetAt={state.nextBoundaryAt}
              serverNow={state.serverNow}
              totalSeconds={QUESTION_TIME_S}
              size={200}
              urgency
            />
          )}
          <h1>{state.question?.text}</h1>
          <ol>
            {state.question?.options.map((option, i) => (
              <li key={i}>{option}</li>
            ))}
          </ol>
        </div>
      );
    case "pause":
      return (
        <div>
          <p>{state.players} playing</p>
          <p>
            After question {phase.index + 1} of {state.questionCount}
          </p>
          <h1>Current top 5</h1>
          <ol>
            {state.top.map((row) => (
              <li key={row.rank}>
                {row.nickname} — {row.score}
              </li>
            ))}
          </ol>
        </div>
      );
    case "final":
      return (
        <div>
          <h1>Winner</h1>
          {/* TODO: look above, public endpont needed for results */}
        </div>
      );
  }
}
