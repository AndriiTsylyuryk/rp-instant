import type { CSSProperties, ReactNode } from "react";
import type { PublicQuestion } from "@rp/shared";
import { optionLetter } from "../lib/format";
import { Answers, Headline, Label, QuestionBody, QuestionHead } from "../pages/Screen.styles";

/** The question and its options; `aside` is the timer or the check, `reveal` marks the right answer. */
export function ScreenQuestion({
  index,
  count,
  question,
  aside,
  reveal,
}: {
  index: number;
  count: number;
  question: PublicQuestion | null;
  aside: ReactNode;
  reveal?: { correctOption?: number; shares: number[] | null };
}) {
  return (
    <QuestionBody>
      <QuestionHead>
        <div>
          <Label>
            Question {index + 1} of {count}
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
