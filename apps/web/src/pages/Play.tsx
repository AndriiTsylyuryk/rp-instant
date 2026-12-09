import { useState } from "react";
import { Navigate } from "react-router-dom";
import { fetchPlayState } from "../api/game";
import type { PlayStateResponse } from "../api/game";
import { isApiError } from "../api/http";
import type { Schedule } from "@rp/shared";
import { Final } from "./Final";
import { Lobby } from "./Lobby";
import { Question, type Answered } from "./Question";
import { Reveal } from "./Reveal";
import { useGameState } from "../hooks/useGameState";

export default function Play() {
  const { state, error, schedule } = useGameState(fetchPlayState, []);
  const [answered, setAnswered] = useState<Answered | null>(null);

  if (isApiError(error) && error.status === 401) {
    return <Navigate to="/" replace />;
  }

  if (!state) {
    return <p>Loading…</p>;
  }

  // "get-ready" is the short buffer before question 1: the lobby stays on.
  if (
    typeof state.phase !== "string" &&
    (state.phase.type === "lobby" || state.phase.type === "get-ready")
  ) {
    return <Lobby state={state} schedule={schedule} />;
  }

  return (
    <PhaseView
      state={state as PlayStateResponse}
      schedule={schedule}
      answered={answered}
      onAnswered={setAnswered}
    />
  );
}

function PhaseView({
  state,
  schedule,
  answered,
  onAnswered,
}: {
  state: PlayStateResponse;
  schedule: Schedule | null;
  answered: Answered | null;
  onAnswered: (answered: Answered) => void;
}) {
  const { phase } = state;

  if (typeof phase === "string") {
    return <Final state={state} />;
  }

  switch (phase.type) {
    case "lobby":
    case "get-ready":
      return null; // Play renders <Lobby> instead.
    case "question":
      return (
        <Question
          key={phase.index}
          state={state}
          schedule={schedule}
          index={phase.index}
          onAnswered={onAnswered}
        />
      );
    case "pause":
      return (
        <Reveal
          state={state}
          schedule={schedule}
          index={phase.index}
          answered={answered?.index === phase.index ? answered : null}
        />
      );
    case "final":
      return <Final state={state} />;
  }
}
