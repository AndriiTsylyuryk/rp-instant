import { Navigate } from "react-router-dom";
import { fetchPlayState } from "../api/game";
import type { PlayStateResponse } from "../api/game";
import { isApiError } from "../api/http";
import { AuthCta } from "../components/AuthCta";
import type { Schedule } from "@rp/shared";
import { Lobby } from "./Lobby";
import { Question } from "./Question";
import { useGameState } from "../hooks/useGameState";

export default function Play() {
  const { state, error, schedule } = useGameState(fetchPlayState, []);

  if (isApiError(error) && error.status === 401) {
    return <Navigate to="/" replace />;
  }

  if (!state) {
    return <p>Loading…</p>;
  }

  if (typeof state.phase !== "string" && state.phase.type === "lobby") {
    return <Lobby state={state} schedule={schedule} />;
  }

  return (
    <section>
      <AuthCta key={`${state.game.id}:${state.me.id}`} phase={state.phase} />
      <PhaseView state={state as PlayStateResponse} schedule={schedule} />
    </section>
  );
}

function PhaseView({
  state,
  schedule,
}: {
  state: PlayStateResponse;
  schedule: Schedule | null;
}) {
  const { phase } = state;

  if (typeof phase === "string") {
    return <Results state={state} />;
  }

  switch (phase.type) {
    case "lobby":
      return null; // Play renders <Lobby> instead.
    case "get-ready":
      return <h1>Get ready for question {phase.nextIndex + 1}</h1>;
    case "question":
      return (
        <Question
          key={phase.index}
          state={state}
          schedule={schedule}
          index={phase.index}
        />
      );
    case "pause":
      return (
        <div>
          <h1>Question {phase.index + 1} result</h1>
          <p>
            Your score: {state.me.score} · rank {state.me.rank}
          </p>
          {/* TODO: highlight correct answer using state.reveal */}
        </div>
      );
    case "final":
      return <Results state={state} />;
  }
}

function Results({ state }: { state: PlayStateResponse }) {
  return (
    <div>
      <h1>Game over</h1>
      <p>
        Your score: {state.me.score} · rank {state.me.rank}
      </p>
      <ol>
        {state.top.map((row) => (
          <li key={row.rank}>
            {row.nickname}: {row.score}
          </li>
        ))}
      </ol>
      {/*  AuthCta on top, asks to save resulst */}
    </div>
  );
}
