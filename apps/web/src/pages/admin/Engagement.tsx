import type { KeyboardEvent } from "react";
import { Bar, Card, Field, Hint, Label, Note, Row, Score, Title } from "./Engagement.styles";

/**
 * How much of the arena played: the game's players over the attendance the manager types in.
 * The number is saved when the field loses focus (Enter does that too), and the score follows it.
 */
export default function Engagement({
  played,
  attendance,
  onSave,
}: {
  played: number;
  attendance: number | null;
  onSave: (attendance: number) => void;
}) {
  // More players than people in the arena is possible (the PIN works from the sofa): the bar stops at full.
  const share = attendance ? (played / attendance) * 100 : 0;

  return (
    <Card>
      <Title>Engagement</Title>
      {attendance !== null && (
        <>
          <Score>
            {Math.round(share)}%<span>of the arena played the quiz</span>
          </Score>
          <Bar variant="determinate" aria-label="Engagement" value={Math.min(100, share)} />
          <Note>
            {played} played · {Math.max(0, attendance - played)} did not
          </Note>
        </>
      )}
      <Row>
        <Label>
          Attendance
          <Field
            defaultValue={attendance ?? ""}
            onBlur={(e) => {
              const value = Number(e.target.value);
              if (!Number.isInteger(value) || value < 1) {
                e.target.value = String(attendance ?? ""); // not a head count: keep the saved one
              } else if (value !== attendance) {
                onSave(value);
              }
            }}
            slotProps={{
              htmlInput: {
                inputMode: "numeric",
                onKeyDown: (e: KeyboardEvent<HTMLInputElement>) =>
                  e.key === "Enter" && e.currentTarget.blur(),
              },
            }}
          />
        </Label>
        <Hint>People in the arena. Change it any time, the score updates on its own.</Hint>
      </Row>
    </Card>
  );
}
