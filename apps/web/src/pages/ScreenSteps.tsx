import type { CSSProperties } from "react";
import { answerShares, type LeaderboardRow, type ScreenStep } from "@rp/shared";
import type { ScreenState } from "../api/game";
import { ScreenFrame } from "../components/ScreenFrame";
import { SITE_DOMAIN } from "../lib/contact";
import { formatPoints } from "../lib/format";
import {
  Check,
  Closing,
  Headline,
  Label,
  Podium,
  QuestionBody,
  QuestionHead,
  RevealAnswers,
  WinnerBody,
} from "./Screen.styles";

/** After a question closes: the right answer and how the players split (null until counted). */
export function ScreenReveal({ state }: { state: ScreenState }) {
  const { question, reveal } = state;
  const shares = reveal?.counts ? answerShares(reveal.counts) : null;
  const total = reveal?.counts?.reduce((sum, n) => sum + n, 0);

  return (
    <ScreenFrame meta={total ? `${total} answers in` : undefined}>
      <QuestionBody>
        <QuestionHead>
          <div>
            <Label>
              Question {(reveal?.index ?? 0) + 1} of {state.questionCount}
            </Label>
            <Headline>{question?.text}</Headline>
          </div>
          <Check>✓</Check>
        </QuestionHead>
        <RevealAnswers>
          {question?.options.map((option, i) => (
            <li
              key={i}
              data-key={String.fromCharCode(65 + i)}
              data-correct={reveal?.correctOption === i ? "" : undefined}
              style={{ "--share": `${shares?.[i] ?? 0}%` } as CSSProperties}
            >
              {option}
              {shares && <span>{shares[i]}%</span>}
            </li>
          ))}
        </RevealAnswers>
      </QuestionBody>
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
          <h2>{top[0].nickname}</h2>
          <p>{formatPoints(top[0].score)} points</p>
          <Podium>
            {top.map((row) => (
              <li key={row.rank}>
                <span>{String(row.rank).padStart(2, "0")}</span>
                <span>{row.nickname}</span>
                <span>{formatPoints(row.score)}</span>
              </li>
            ))}
          </Podium>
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
