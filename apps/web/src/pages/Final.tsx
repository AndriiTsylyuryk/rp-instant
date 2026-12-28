import { useState } from "react";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import { visuallyHidden } from "@mui/utils"; // ships with @mui/material
import type { PlayStateResponse } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { Bold } from "../i18n/Bold";
import { useT } from "../i18n";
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
  const t = useT();
  const [step, setStep] = useState<"table" | "save" | "skipped">("table");
  const winner = top[0];
  // A guest is asked to save the score; a fan goes straight to the account.
  const isGuest = !!viewer && isAuthCtaVisible(viewer, phase);
  const canContinue = isGuest || viewer?.kind === "fan";

  if (isGuest && step === "save") {
    return <SaveScore score={me.score} clubId={state.game.clubId} onSkip={() => setStep("skipped")} />;
  }

  return (
    <Root>
      <h1 style={visuallyHidden}>{t.final.gameOver}</h1>
      <Bar>
        <WarmUp>{t.final.final}</WarmUp>
        <span>{me.nickname}</span>
        <Score>{formatPoints(me.score)}</Score>
      </Bar>

      {winner && (
        <Winner>
          <Eyebrow>{t.final.tonightsWinner}</Eyebrow>
          <WinnerName>{winner.nickname}</WinnerName>
          <p>{t.points(formatPoints(winner.score))}</p>
        </Winner>
      )}

      <Place>{ordinal(me.rank)}</Place>
      <Rank>
        <Bold text={t.final.rank(players, formatPoints(me.score))} />
      </Rank>

      <Leaderboard title={t.final.table} top={top} me={me} size={5} final />

      {canContinue && step === "table" && (
        <Actions>
          <Button
            fullWidth
            variant="contained"
            {...(isGuest
              ? { onClick: () => setStep("save") }
              : { component: Link, to: "/me" })}
          >
            {t.final.continue} <span aria-hidden>&nbsp;→</span>
          </Button>
        </Actions>
      )}
    </Root>
  );
}
