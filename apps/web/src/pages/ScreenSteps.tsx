import { answerShares, type LeaderboardRow, type ScreenStep } from "@rp/shared";
import type { ScreenState } from "../api/game";
import { RankRows } from "../components/RankRows";
import { ScreenFrame } from "../components/ScreenFrame";
import { ScreenQuestion } from "../components/ScreenQuestion";
import { SITE_DOMAIN } from "../lib/contact";
import { formatPoints } from "../lib/format";
import {
  Check,
  Closing,
  Headline,
  Label,
  Podium,
  WinnerBody,
} from "./Screen.styles";

/** Winner nicknames longer than this get a smaller font: 20 mixed-case letters wrap at the full size. */
const LONG_NICKNAME = 12;

/**
 * After a question closes: the right answer and how the players split (null until counted).
 * The index comes from the phase, which the clock moves on before the server's `reveal` arrives.
 */
export function ScreenReveal({ state, index }: { state: ScreenState; index: number }) {
  const { question, reveal } = state;
  const shares = reveal?.counts ? answerShares(reveal.counts) : null;
  const total = reveal?.counts?.reduce((sum, n) => sum + n, 0);

  return (
    <ScreenFrame meta={total ? `${total} answers in` : undefined}>
      <ScreenQuestion
        index={index}
        count={state.questionCount}
        question={question}
        aside={<Check>✓</Check>}
        reveal={{ correctOption: reveal?.correctOption ?? undefined, shares }}
      />
    </ScreenFrame>
  );
}

/**
 * After the game: the winner for a minute, the sign-up call for 30 s, then the ad until the
 * screen is closed. Nobody played (no winner), or the game has no timeline: the ad.
 */
export function ScreenGameOver({
  step,
  top,
}: {
  step: ScreenStep | null;
  top: LeaderboardRow[];
}) {
  const type = step === null || top.length === 0 ? "ad" : step.type;

  if (type === "winner") {
    return (
      <ScreenFrame meta="Final">
        <WinnerBody>
          <Label>Quiz winner</Label>
          <Headline>Winner</Headline>
          <h2 data-long={top[0].nickname.length > LONG_NICKNAME || undefined}>
            {top[0].nickname}
          </h2>
          <p>{formatPoints(top[0].score)} points</p>
          <RankRows rows={top} List={Podium} />
        </WinnerBody>
      </ScreenFrame>
    );
  }

  if (type === "keep-points") {
    return (
      <ScreenFrame>
        <Closing>
          <div>
            <Headline>Keep your points.</Headline>
            <p>Complete sign-up on your phone to save your scores and track your progress.</p>
          </div>
          <div>
            <hr />
            <small>No betting, no real money, no gambling — just the fun of playing along together.</small>
          </div>
        </Closing>
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame meta="For clubs">
      <Closing>
        <Headline>
          Want this game
          <br />
          at your venue?
        </Headline>
        <div>
          <Label>Sign up at</Label>
          <strong>{SITE_DOMAIN}</strong>
        </div>
      </Closing>
    </ScreenFrame>
  );
}
