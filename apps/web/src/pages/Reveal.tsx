import type { Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { formatPoints, optionLetter } from "../lib/format";
import { Leaderboard } from "./Leaderboard";
import { GameBar, type Answered } from "./Question";
import { Card, Root, Status } from "./Question.styles";
import {
  Answer,
  Answers,
  Gained,
  Pending,
} from "./Reveal.styles";

type Props = {
  state: PlayStateResponse;
  schedule: Schedule | null;
  index: number;
  /** This player's answer; null if there was none or the page was reloaded. */
  answered: Answered | null;
};

/** The pause after a question: the right answer, the points and the leaders. */
export function Reveal({ state, schedule, index, answered }: Props) {
  const { question, reveal, me } = state;

  if (!question) return <p>Loading…</p>;

  // The last poll may be older than the answer.
  const score = Math.max(me.score, answered?.total ?? 0);
  const promo = question.kind === "promo";
  const next = schedule?.questions.slice(index + 1) ?? [];
  const bar = (
    <GameBar
      state={state}
      schedule={schedule}
      index={index}
      score={score}
      gained={!!answered?.points}
    />
  );

  if (promo) {
    return (
      <Root>
        {bar}
        <Card>
          <h1>{question.text}</h1>
        </Card>
        <Status>
          {next[0]?.kind === "quiz" ? "Thanks! Real questions next." : "Thanks!"}
        </Status>
      </Root>
    );
  }

  // The player's own pick is marked at once; the poll that brings the right
  // answer comes a few seconds later.
  const correct =
    reveal?.correctOption ?? (answered?.isCorrect ? answered.option : null);
  const wrong = answered && !answered.isCorrect ? answered.option : null;

  return (
    <Root>
      {bar}
      <Card>
        <h1>{question.text}</h1>
      </Card>

      <Answers>
        {correct === null && <Pending key="pending" />}
        {[correct, wrong].map(
          (option) =>
            option !== null && (
              <Answer key={option} correct={option === correct}>
                <span>{optionLetter(option)}</span>
                {question.options[option]}
                <span
                  role="img"
                  aria-label={
                    option === correct
                      ? "Correct answer"
                      : "Your answer, wrong"
                  }
                >
                  {option === correct ? "✓" : "✕"}
                </span>
              </Answer>
            ),
        )}
      </Answers>

      {!!answered?.points && (
        <div role="status">
          <Gained>+{formatPoints(answered.points)}</Gained>
        </div>
      )}

      <Leaderboard
        title="Live leaderboard"
        top={state.top}
        me={{ rank: me.rank, nickname: me.nickname, score }}
        size={wrong === null ? 5 : 4}
      />
    </Root>
  );
}
