import type { KeyboardEvent } from "react";
import { useT } from "../../i18n";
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
  const t = useT().admin.engagement;
  // More players than people in the arena is possible (the PIN works from the sofa): the bar stops at full.
  const share = attendance ? (played / attendance) * 100 : 0;

  return (
    <Card>
      <Title>{t.title}</Title>
      {attendance !== null && (
        <>
          <Score>
            {Math.round(share)}%<span>{t.ofArena}</span>
          </Score>
          <Bar variant="determinate" aria-label={t.title} value={Math.min(100, share)} />
          <Note>{t.playedDidNot(played, Math.max(0, attendance - played))}</Note>
        </>
      )}
      <Row>
        <Label>
          {t.attendance}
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
        <Hint>{t.hint}</Hint>
      </Row>
    </Card>
  );
}
