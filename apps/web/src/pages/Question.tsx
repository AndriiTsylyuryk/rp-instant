import { useState } from "react";
import { Alert } from "@mui/material";
import { BASE_POINTS, QUESTION_TIME_S, type Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { isApiError } from "../api/http";
import { GameTimer } from "../components/GameTimer";
import { useT } from "../i18n";
import { describeAnswerError } from "../lib/errorMessages";
import { formatPoints, optionLetter } from "../lib/format";
import {
  Bar,
  Card,
  Footer,
  Grid,
  List,
  Root,
  Row,
  Score,
  SponsorBadge,
  Status,
  Tile,
  WarmUp,
} from "./Question.styles";

type Props = {
  state: PlayStateResponse;
  schedule: Schedule | null;
  index: number;
  /** Sends the pick down the game socket; resolves once the server took it. */
  answer: (index: number, option: number) => Promise<void>;
};

type BarProps = {
  state: PlayStateResponse;
  schedule: Schedule | null;
  index: number;
  score: number;
  gained?: boolean;
};

/** Question number, nickname and score above a question and its reveal. */
export function GameBar({ state, schedule, index, score, gained }: BarProps) {
  const t = useT();
  const promo = state.question?.kind === "promo";
  const quiz = schedule?.questions.filter((q) => q.kind === "quiz");
  const number = quiz
    ? `${t.game.q}${quiz.filter((q) => q.index <= index).length}/${quiz.length}`
    : `${t.game.q}${index + 1}`;

  return (
    <Bar>
      {promo ? <WarmUp>{t.game.warmUp}</WarmUp> : <span>{number}</span>}
      <span>{state.me.nickname}</span>
      {promo ? (
        <span>{t.game.noPoints}</span>
      ) : (
        <Score data-gained={gained || undefined}>{formatPoints(score)}</Score>
      )}
    </Bar>
  );
}

/** One live question: a quiz one (rows) or a sponsor warm-up (tiles, no points). */
export function Question({ state, schedule, index, answer }: Props) {
  const question = state.question;
  const t = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!question) return <p>{t.game.loadingQuestion}</p>;

  const promo = question.kind === "promo";
  const quizNext = schedule?.questions[index + 1]?.kind === "quiz";

  async function pick(option: number) {
    setPicked(option);
    setError(null);
    try {
      // Scored when the question closes: the pause brings the points.
      await answer(index, option);
      setSaved(true);
    } catch (err) {
      setError(describeAnswerError(err));
      // Lost on the way (the socket was reconnecting): the player may pick again.
      if (isApiError(err) && err.code === "network") setPicked(null);
    }
  }


  return (
    <Root>
      <GameBar
        state={state}
        schedule={schedule}
        index={index}
        score={state.me.score}
      />

      <Card>
        <h1>{question.text}</h1>
        {/* The warm-up design has no timer. */}
        {!promo && state.nextBoundaryAt !== null && (
          <GameTimer
            targetAt={state.nextBoundaryAt}
            serverNow={state.serverNow}
            totalSeconds={QUESTION_TIME_S}
            size={56}
            strokeWidth={3}
            color="#c8f24d"
            urgency
          />
        )}
      </Card>

      {promo ? (
        <Grid>
          {question.options.map((text, i) => (
            <Tile
              key={i}
              disabled={picked !== null}
              aria-pressed={picked === i}
              onClick={() => void pick(i)}
            >
              {text}
              <small>
                {optionLetter(i)}
                {picked === i && t.game.yourPick}
              </small>
            </Tile>
          ))}
        </Grid>
      ) : (
        <List>
          {question.options.map((text, i) => (
            <Row
              key={i}
              disabled={picked !== null}
              aria-pressed={picked === i}
              onClick={() => void pick(i)}
            >
              <span>{optionLetter(i)}</span>
              <span>{text}</span>
            </Row>
          ))}
        </List>
      )}

      {promo && saved && (
        <Status role="status">
          <p>{quizNext ? t.game.thanksNext : t.game.thanks}</p>
        </Status>
      )}
      {error && <Alert severity="error">{error}</Alert>}

      {promo ? (
        <Footer>
          <SponsorBadge>{t.game.sponsorRound}</SponsorBadge>
        </Footer>
      ) : (
        picked === null && (
          <Footer>
            {t.game.upTo(formatPoints(BASE_POINTS * (question.doublePoints ? 2 : 1)))}
          </Footer>
        )
      )}
    </Root>
  );
}
