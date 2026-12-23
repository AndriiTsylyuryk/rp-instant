import { Navigate } from "react-router-dom";
import type { PlayStateResponse } from "../api/game";
import { Final } from "./Final";
import { Lobby } from "./Lobby";
import { Question } from "./Question";
import { Reveal } from "./Reveal";
import { useGameSocket } from "../hooks/useGameSocket";
import { useT } from "../i18n";

export default function Play() {
  const { state, error, answer } = useGameSocket<PlayStateResponse>(null);
  const t = useT();

  // No session, or its game is gone: back to the start.
  if (error) {
    return <Navigate to="/" replace />;
  }

  // The player's own part comes right after the game's state.
  if (!state?.me) {
    return <p>{t.loading}</p>;
  }

  const { phase } = state;
  const schedule = state.game.schedule;

  if (typeof phase === "string") {
    return <Final state={state} />;
  }

  switch (phase.type) {
    case "lobby":
      return <Lobby state={state} schedule={schedule} />;
    case "question":
      return (
        <Question
          key={phase.index}
          state={state}
          schedule={schedule}
          index={phase.index}
          answer={answer}
        />
      );
    case "pause":
      return <Reveal state={state} schedule={schedule} index={phase.index} />;
    case "final":
      return <Final state={state} />;
  }
}
