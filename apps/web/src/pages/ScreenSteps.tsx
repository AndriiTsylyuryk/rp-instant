import { answerShares, type LeaderboardRow, type ScreenStep } from "@rp/shared";
import type { ScreenState } from "../api/game";
import { RankRows } from "../components/RankRows";
import { ScreenFrame } from "../components/ScreenFrame";
import { ScreenQuestion } from "../components/ScreenQuestion";
import { SITE_DOMAIN } from "../lib/contact";
import { useT } from "../i18n";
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
  const t = useT();
  const shares = reveal?.counts ? answerShares(reveal.counts) : null;
  const total = reveal?.counts?.reduce((sum, n) => sum + n, 0);

  return (
    <ScreenFrame
      meta={total ? t.screen.answersIn(total) : undefined}
      sponsor={question?.sponsor}
    >
      <ScreenQuestion
        schedule={state.game.schedule}
        index={index}
        count={state.questionCount}
        question={question}
        // A promo has no right answer: only the shares.
        aside={question?.kind !== "promo" && <Check>✓</Check>}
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
  const t = useT();
  const type = step === null || top.length === 0 ? "ad" : step.type;

  if (type === "winner") {
    return (
      <ScreenFrame meta={t.screen.final}>
        <WinnerBody>
          <Label>{t.screen.quizWinner}</Label>
          <Headline>{t.winner}</Headline>
          <h2 data-long={top[0].nickname.length > LONG_NICKNAME || undefined}>
            {top[0].nickname}
          </h2>
          <p>{t.points(formatPoints(top[0].score))}</p>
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
            <Headline>{t.screen.keepPoints}</Headline>
            <p>{t.screen.keepPointsText}</p>
          </div>
          <div>
            <hr />
            <small>{t.screen.noBetting}</small>
          </div>
        </Closing>
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame meta={t.forClubs}>
      <Closing>
        <Headline>
          {t.screen.wantThis}
          <br />
          {t.screen.atYourVenue}
        </Headline>
        <div>
          <Label>{t.screen.signUpAt}</Label>
          <strong>{SITE_DOMAIN}</strong>
        </div>
      </Closing>
    </ScreenFrame>
  );
}
