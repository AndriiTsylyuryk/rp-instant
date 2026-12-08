import { useState } from "react";
import { Alert } from "@mui/material";
import { BASE_POINTS, QUESTION_TIME_S, type Schedule } from "@rp/shared";
import { submitAnswer } from "../api/game";
import type { PlayStateResponse } from "../api/game";
import { GameTimer } from "../components/GameTimer";
import { describeAnswerError } from "../lib/errorMessages";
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
};

const formatPoints = (n: number) => n.toLocaleString("en-US").replaceAll(",", " ");

/** One live question: a quiz one (rows) or a sponsor warm-up (tiles, no points). */
export function Question({ state, schedule, index }: Props) {
  const question = state.question;
  const [picked, setPicked] = useState<number | null>(null);
  const [answeredIn, setAnsweredIn] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  // When the question opened, on the clock of this device.
  const [openedAt] = useState(() => {
    const left = (state.nextBoundaryAt ?? state.serverNow) - state.serverNow;
    return performance.now() - (QUESTION_TIME_S * 1000 - left);
  });

  if (!question) return <p>Loading question…</p>;

  const promo = question.kind === "promo";
  const quiz = schedule?.questions.filter((q) => q.kind === "quiz");
  const number = quiz
    ? `Q${quiz.filter((q) => q.index <= index).length}/${quiz.length}`
    : `Q${index + 1}`;
  const quizNext = schedule?.questions[index + 1]?.kind === "quiz";

  async function pick(option: number, clickedAt: number) {
    const seconds = (clickedAt - openedAt) / 1000;
    setPicked(option);
    setError(null);
    try {
      await submitAnswer(index, option);
      setAnsweredIn(seconds);
    } catch (err) {
      setError(describeAnswerError(err));
    }
  }

  const letter = (i: number) => String.fromCharCode(65 + i);

  return (
    <Root>
      <Bar>
        {promo ? <WarmUp>WARM-UP</WarmUp> : <span>{number}</span>}
        <span>{state.me.nickname}</span>
        {promo ? (
          <span>no points</span>
        ) : (
          <Score>{formatPoints(state.me.score)}</Score>
        )}
      </Bar>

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
              onClick={(e) => void pick(i, e.timeStamp)}
            >
              {text}
              <small>
                {letter(i)}
                {picked === i && " · your pick"}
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
              onClick={(e) => void pick(i, e.timeStamp)}
            >
              <span>{letter(i)}</span>
              <span>{text}</span>
            </Row>
          ))}
        </List>
      )}

      <Status role="status">
        {answeredIn !== null &&
          (promo ? (
            <p>{quizNext ? "Thanks! Real questions next." : "Thanks!"}</p>
          ) : (
            <>
              <strong>Locked in.</strong>
              Answered in {answeredIn.toFixed(1)}s · eyes on the big screen
            </>
          ))}
      </Status>
      {error && <Alert severity="error">{error}</Alert>}

      {promo ? (
        <Footer>
          <SponsorBadge>Sponsor round · warm-up</SponsorBadge>
        </Footer>
      ) : (
        picked === null && (
          <Footer>
            Up to {formatPoints(BASE_POINTS * (question.doublePoints ? 2 : 1))}{" "}
            points. Faster is more.
          </Footer>
        )
      )}
    </Root>
  );
}
