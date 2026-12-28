import type { CSSProperties, ReactNode } from "react";
import { quizNumber, type PublicQuestion, type Schedule } from "@rp/shared";
import { useT } from "../i18n";
import { optionLetter } from "../lib/format";
import { Answers, Headline, Label, QuestionBody, QuestionHead } from "../pages/Screen.styles";

/** The question and its options; `aside` is the timer or the check, `reveal` marks the right answer. */
export function ScreenQuestion({
  schedule,
  index,
  count,
  question,
  aside,
  reveal,
}: {
  schedule: Schedule | null;
  index: number;
  count: number;
  question: PublicQuestion | null;
  aside: ReactNode;
  reveal?: { correctOption?: number; shares: number[] | null };
}) {
  const t = useT();
  return (
    <QuestionBody>
      <QuestionHead>
        <div>
          <Label>
            {/* From the schedule: the question itself may not have come yet. Promos have no number. */}
            {schedule?.questions[index]?.kind === "promo"
              ? t.screen.warmUp
              : t.screen.question(quizNumber(schedule, index), count)}
          </Label>
          <Headline>{question?.text}</Headline>
        </div>
        {aside}
      </QuestionHead>
      <Answers data-reveal={reveal ? "" : undefined}>
        {question?.options.map((option, i) => (
          <li
            key={i}
            data-key={optionLetter(i)}
            data-correct={reveal?.correctOption === i ? "" : undefined}
            style={reveal && ({ "--share": `${reveal.shares?.[i] ?? 0}%` } as CSSProperties)}
          >
            {option}
            {reveal?.shares && <span>{reveal.shares[i]}%</span>}
          </li>
        ))}
      </Answers>
    </QuestionBody>
  );
}
