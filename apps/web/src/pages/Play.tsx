import { useEffect } from "react";
import type { Sponsor } from "@rp/shared";
import { Navigate, useOutletContext } from "react-router-dom";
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
  // PlayerLayout's header shows it.
  const setSponsor = useOutletContext<(sponsor: Sponsor | null) => void>();
  // A promo's sponsor is in the header for its question and its pause.
  const sponsor = state?.question?.kind === "promo" ? state.question.sponsor : null;
  const name = sponsor?.name;
  const logoUrl = sponsor?.logoUrl ?? null;
  useEffect(() => {
    setSponsor(name === undefined ? null : { name, logoUrl });
    return () => setSponsor(null);
  }, [setSponsor, name, logoUrl]);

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
      // A promo has no answer to reveal: the same Question (same key) stays, with the pick.
      if (state.question?.kind === "promo") {
        return (
          <Question
            key={phase.index}
            state={state}
            schedule={schedule}
            index={phase.index}
            answer={answer}
          />
        );
      }
      return <Reveal state={state} schedule={schedule} index={phase.index} />;
    case "final":
      return <Final state={state} />;
  }
}
