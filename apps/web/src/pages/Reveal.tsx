import type { Schedule } from "@rp/shared";
import type { PlayStateResponse } from "../api/game";
import { formatPoints, optionLetter } from "../lib/format";
import { Leaderboard } from "./Leaderboard";
import { GameBar } from "./Question";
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
};

/** The pause after a question: the right answer, the points and the leaders. */
export function Reveal({ state, schedule, index }: Props) {
  const { question, reveal, me } = state;
  // This player's answer to this question; null if it gave none.
  const answered = state.last?.index === index ? state.last : null;

  if (!question) return <p>Loading…</p>;

  const score = me.score;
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

  // The right answer comes with the pause; a player who connected in the
  // moment between the close and the scoring sees its own pick until then.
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
