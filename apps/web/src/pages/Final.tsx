import { useState } from "react";
import { Button } from "@mui/material";
import { visuallyHidden } from "@mui/utils"; // ships with @mui/material
import type { PlayStateResponse } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { isAuthCtaVisible } from "../lib/authCta";
import { formatPoints, ordinal } from "../lib/format";
import { Actions, Eyebrow, Place, Winner, WinnerName } from "./Final.styles";
import { Leaderboard } from "./Leaderboard";
import { Bar, Root, Score, WarmUp } from "./Question.styles";
import { Rank } from "./Reveal.styles";
import { SaveScore } from "./SaveScore";

/** The end of the game: the winner, this player's place and the table. */
export function Final({ state }: { state: PlayStateResponse }) {
  const { me, players, top, phase } = state;
  const { viewer } = useAuth();
  const [step, setStep] = useState<"table" | "save" | "skipped">("table");
  const winner = top[0];
  // Only a guest has a next step: saving the score.
  const canContinue = !!viewer && isAuthCtaVisible(viewer, phase);

  if (canContinue && step === "save") {
    return <SaveScore score={me.score} onSkip={() => setStep("skipped")} />;
  }

  return (
    <Root>
      <h1 style={visuallyHidden}>Game over</h1>
      <Bar>
        <WarmUp>FINAL</WarmUp>
        <span>{me.nickname}</span>
        <Score>{formatPoints(me.score)}</Score>
      </Bar>

      {winner && (
        <Winner>
          <Eyebrow>Tonight's winner</Eyebrow>
          <WinnerName>{winner.nickname}</WinnerName>
          <p>
            {formatPoints(winner.score)} points
            {winner.nickname === me.nickname && " · head down to the floor now."}
          </p>
        </Winner>
      )}

      <Place>{ordinal(me.rank)}</Place>
      <Rank>
        of {players} · <strong>{formatPoints(me.score)}</strong> points
      </Rank>

      <Leaderboard title="Final table" top={top} me={me} size={5} final />

      {canContinue && step === "table" && (
        <Actions>
          <Button
            fullWidth
            variant="contained"
            onClick={() => setStep("save")}
          >
            Continue <span aria-hidden>&nbsp;→</span>
          </Button>
        </Actions>
      )}
    </Root>
  );
}
