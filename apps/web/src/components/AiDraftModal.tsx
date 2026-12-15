import { useState } from "react";
import { aiDraftQuestions } from "../api/admin";
import type { QuestionDraft } from "../api/admin";
import { describeAdminError } from "../lib/adminErrors";
import { Modal } from "./Modal";
import { QuestionModal } from "./QuestionModal";

const MAX_COUNT = 10;
const MAX_AVOID = 30;

type Props = {
  room: number;
  existing: string[];
  /** The confirm button reads "{addLabel} (3)". */
  addLabel?: string;
  onAdd: (questions: QuestionDraft[]) => void;
  onClose: () => void;
};

export function AiDraftModal({
  room,
  existing,
  addLabel = "Add to game",
  onAdd,
  onClose,
}: Props) {
  const maxCount = Math.max(1, Math.min(MAX_COUNT, room));
  const [count, setCount] = useState(Math.min(5, maxCount));
  const [drafts, setDrafts] = useState<QuestionDraft[] | null>(null);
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
    } catch (err) {
      setError(describeAdminError(err));
    } finally {
      setBusy(false);
    }
  }

  if (drafts === null) {
    return (
      <Modal title="Draft questions with AI" onClose={onClose}>
        <div className="form">
          <label>
            How many questions (1–{maxCount})
            <input
              type="number"
              min={1}
              max={maxCount}
              value={count}
              onChange={(e) =>
                setCount(
                  Math.min(maxCount, Math.max(1, Number(e.target.value) || 1)),
                )
              }
            />
          </label>
          <p className="muted">
            Questions are about your club&apos;s sport, in your club&apos;s
            language. AI can make mistakes: check every question and answer
            before you use it.
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => void generate()}
            >
              {busy ? "Generating…" : "Generate"}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  const shown = Math.min(drafts.length, room);

  return (
    <Modal title="Review AI questions" onClose={onClose}>
      <ol className="question-list">
        {drafts.map((q, i) => (
          <li key={i}>
            <div>
              <strong>{q.text}</strong>
              <div className="muted">Answer: {q.options[q.correctOption]}</div>
            </div>
            <div className="row-actions">
              <button className="btn" onClick={() => setEditing(i)}>
                Edit
              </button>
              <button
                className="btn"
                onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ol>
      {drafts.length === 0 && <p>No questions left.</p>}

      {error && <p role="alert">{error}</p>}

      <div className="modal-actions">
        <button className="btn" disabled={busy} onClick={() => void generate()}>
          {busy ? "Generating…" : "Regenerate"}
        </button>
        <button
          className="btn primary"
          disabled={drafts.length === 0}
          onClick={() => onAdd(drafts.slice(0, room))}
        >
          {addLabel} ({shown})
        </button>
      </div>

      {editing !== null && (
        <QuestionModal
          title="Edit question"
          initial={drafts[editing]}
          onClose={() => setEditing(null)}
          onSave={(question) => {
            setDrafts(drafts.map((d, i) => (i === editing ? question : d)));
            setEditing(null);
          }}
          onDelete={() => {
            setDrafts(drafts.filter((_, i) => i !== editing));
            setEditing(null);
          }}
        />
      )}
    </Modal>
  );
}
