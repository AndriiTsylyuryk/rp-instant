import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { aiDraftQuestions } from "../api/admin";
import type { QuestionDraft } from "../api/admin";
import pencil from "../assets/icons/pencil.svg";
import { useT } from "../i18n";
import { describeAdminError } from "../lib/adminErrors";
import {
  BoxOff,
  BoxOn,
  Draft,
  Drafts,
  EditButton,
  Pick,
  ReviewActions,
} from "./AiDraftModal.styles";
import { Modal } from "./Modal";
import { Actions, Caps, Field, Group, Note } from "./Modal.styles";
import { QuestionModal } from "./QuestionModal";

const MAX_COUNT = 10;
const MAX_AVOID = 30;

type Props = {
  room: number;
  existing: string[];
  /** The confirm button reads "{addLabel} (3)"; without it, "Add 3 questions". */
  addLabel?: string;
  onAdd: (questions: QuestionDraft[]) => void;
  onClose: () => void;
};

export function AiDraftModal({ room, existing, addLabel, onAdd, onClose }: Props) {
  const { admin } = useT();
  const t = admin.ai;
  const maxCount = Math.max(1, Math.min(MAX_COUNT, room));
  const [count, setCount] = useState(Math.min(5, maxCount));
  const [drafts, setDrafts] = useState<QuestionDraft[] | null>(null);
  // Which drafts are ticked, one flag per draft: only those are added.
  const [picked, setPicked] = useState<boolean[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const avoid = [...existing, ...(drafts ?? []).map((d) => d.text)];
      const questions = await aiDraftQuestions({
        count,
        avoid: avoid.slice(-MAX_AVOID),
      });
      setDrafts(questions.map((q) => ({ ...q, origin: "ai" as const })));
      setPicked(questions.map(() => true));
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setBusy(false);
    }
  }

  if (drafts === null) {
    return (
      <Modal title={t.title} onClose={onClose}>
        <Group>
          <Caps htmlFor="ai-count">{t.howMany(maxCount)}</Caps>
          <Field
            id="ai-count"
            type="number"
            fullWidth
            value={count}
            onChange={(e) =>
              setCount(
                Math.min(maxCount, Math.max(1, Number(e.target.value) || 1)),
              )
            }
            slotProps={{ htmlInput: { min: 1, max: maxCount } }}
          />
        </Group>
        <Note>{t.note}</Note>
        {error && <Alert severity="error">{error}</Alert>}
        <Actions>
          <Button variant="outlined" onClick={onClose}>
            {admin.cancel}
          </Button>
          <Button variant="contained" loading={busy} onClick={() => void generate()}>
            {t.generate}
          </Button>
        </Actions>
      </Modal>
    );
  }

  const chosen = drafts.filter((_, i) => picked[i]).slice(0, room);
  const label = addLabel
    ? `${addLabel} (${chosen.length})`
    : t.add(chosen.length);

  return (
    <Modal
      title={t.keep}
      eyebrow={t.eyebrow(drafts.length)}
      width={720}
      onClose={onClose}
    >
      <Drafts>
        {drafts.map((q, i) => (
          <Draft key={i} data-skipped={picked[i] ? undefined : true}>
            <label>
              <Pick
                disableRipple
                checked={picked[i]}
                onChange={() => setPicked(picked.map((p, j) => (j === i ? !p : p)))}
                icon={<BoxOff />}
                checkedIcon={<BoxOn aria-hidden>✓</BoxOn>}
              />
              <span>
                <strong>{q.text}</strong>
                <small>{t.rightAnswer(q.options[q.correctOption])}</small>
              </span>
            </label>
            <EditButton aria-label={t.editOf(q.text)} onClick={() => setEditing(i)}>
              <img src={pencil} alt="" width={16} height={16} />
            </EditButton>
          </Draft>
        ))}
      </Drafts>
      {drafts.length === 0 && <Note>{t.noneLeft}</Note>}

      <Note>{t.checkWarning}</Note>

      {error && <Alert severity="error">{error}</Alert>}

      <ReviewActions>
        <Button
          variant="outlined"
          loading={busy}
          endIcon={<span aria-hidden>↻</span>}
          onClick={() => void generate()}
        >
          {t.again}
        </Button>
        <Button
          variant="contained"
          disabled={chosen.length === 0}
          onClick={() => onAdd(chosen)}
        >
          {label}
        </Button>
      </ReviewActions>

      {editing !== null && (
        <QuestionModal
          title={admin.wizard.editQuestion}
          initial={drafts[editing]}
          onClose={() => setEditing(null)}
          onSave={(question) => {
            setDrafts(drafts.map((d, i) => (i === editing ? question : d)));
            setEditing(null);
          }}
          onDelete={() => {
            setDrafts(drafts.filter((_, i) => i !== editing));
            setPicked(picked.filter((_, i) => i !== editing));
            setEditing(null);
          }}
        />
      )}
    </Modal>
  );
}
