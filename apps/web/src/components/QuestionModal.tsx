import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { QUESTION_OPTION_COUNT, QuestionFields } from "@rp/shared";
import { TOPICS } from "../api/admin";
import type { QuestionDraft, Topic } from "../api/admin";
import { describeAdminError } from "../lib/adminErrors";
import { Modal } from "./Modal";

type Props = {
  title: string;
  initial?: QuestionDraft;
  /** Якщо задано, показується вибір теми (банк питань) зі значенням за замовчуванням. */
  topic?: Topic;
  onSave: (question: QuestionDraft, topic: Topic) => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
  onClose: () => void;
};

type FormValues = {
  text: string;
  options: string[];
  correctOption: number;
};

export function QuestionModal({
  title,
  initial,
  topic,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(QuestionFields),
    defaultValues: {
      text: initial?.text ?? "",
      options:
        initial?.options ??
        Array.from({ length: QUESTION_OPTION_COUNT }, () => ""),
      correctOption: initial?.correctOption ?? 0,
    },
  });
  const correct = useWatch({ control, name: "correctOption" });
  const [topicValue, setTopicValue] = useState<Topic>(topic ?? "club");
  const [deleting, setDeleting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const busy = isSubmitting || deleting;

  const fieldError =
    errors.text?.message ??
    (errors.correctOption ? "Select the correct answer." : undefined) ??
    errors.options?.message ??
    errors.options?.root?.message ??
    errors.options?.find?.((o) => o?.message)?.message;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await onSave(
        {
          ...initial,
          text: values.text,
          options: values.options,
          correctOption: values.correctOption,
        },
        topicValue,
      );
    } catch (err) {
      setServerError(describeAdminError(err));
    }
  });

  async function onDeleteClick() {
    if (!onDelete) return;
    setDeleting(true);
    setServerError(null);
    try {
      await onDelete();
    } catch (err) {
      setServerError(describeAdminError(err));
      setDeleting(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={onSubmit} noValidate>
        {topic !== undefined && (
          <label>
            Topic
            <select
              value={topicValue}
              onChange={(e) => setTopicValue(e.target.value as Topic)}
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Question
          <textarea {...register("text")} maxLength={300} rows={3} />
        </label>

        <fieldset>
          <legend>Answers (select the correct one)</legend>
          {Array.from({ length: QUESTION_OPTION_COUNT }, (_, i) => (
            <div className="option-row" key={i}>
              <input
                type="radio"
                // Controlled: RHF's radio handling mishandles a numeric value.
                checked={correct === i}
                onChange={() => setValue("correctOption", i)}
                aria-label={`Answer ${i + 1} is correct`}
              />
              <input
                maxLength={100}
                placeholder={`Answer ${i + 1}`}
                {...register(`options.${i}`)}
              />
            </div>
          ))}
        </fieldset>

        {(fieldError ?? serverError) && (
          <p role="alert">{fieldError ?? serverError}</p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          {onDelete && (
            <button
              type="button"
              className="btn danger"
              disabled={busy}
              onClick={() => void onDeleteClick()}
            >
              Delete
            </button>
          )}
          <button className="btn primary" disabled={busy}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
