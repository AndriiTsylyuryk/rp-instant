import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Alert, Button } from "@mui/material";
import { QUESTION_OPTION_COUNT, QuestionFields } from "@rp/shared";
import { TOPICS } from "../api/admin";
import type { QuestionDraft, Topic } from "../api/admin";
import { describeAdminError } from "../lib/adminErrors";
import { Modal } from "./Modal";
import { Actions, Caps, Field, Group } from "./Modal.styles";
import {
  AnswersHead,
  DeleteButton,
  Form,
  Letter,
  QuestionField,
  RightButton,
  Row,
} from "./QuestionModal.styles";

type Props = {
  title: string;
  /** A small caps line above the title, e.g. "Question 04". */
  eyebrow?: string;
  initial?: QuestionDraft;
  /** When set, a topic picker (question bank) is shown with this default. */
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
  eyebrow,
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

  // MUI's TextField takes the DOM node as `inputRef`, not `ref`.
  const input = (name: "text" | `options.${number}`) => {
    const { ref, ...rest } = register(name);
    return { ...rest, inputRef: ref };
  };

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
    <Modal title={title} eyebrow={eyebrow} onClose={onClose}>
      <Form onSubmit={onSubmit} noValidate>
        {topic !== undefined && (
          <Group>
            <Caps htmlFor="question-topic">Topic</Caps>
            <Field
              id="question-topic"
              select
              value={topicValue}
              onChange={(e) => setTopicValue(e.target.value as Topic)}
              slotProps={{ select: { native: true } }}
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Field>
          </Group>
        )}

        <QuestionField
          multiline
          fullWidth
          placeholder="Question"
          {...input("text")}
          slotProps={{ htmlInput: { maxLength: 300, "aria-label": "Question" } }}
        />

        <Group role="group" aria-labelledby="question-answers">
          <AnswersHead>
            <Caps as="span" id="question-answers">
              Answers · always {QUESTION_OPTION_COUNT}
            </Caps>
            <p>Type in each. Mark one as right.</p>
          </AnswersHead>
          {Array.from({ length: QUESTION_OPTION_COUNT }, (_, i) => {
            const letter = String.fromCharCode(65 + i);
            const right = correct === i;
            return (
              <Row key={i} data-right={right || undefined}>
                <Letter aria-hidden>{letter}</Letter>
                <Field
                  placeholder={`Answer ${letter}`}
                  {...input(`options.${i}`)}
                  slotProps={{
                    htmlInput: { maxLength: 100, "aria-label": `Answer ${letter}` },
                  }}
                />
                {/* Controlled: RHF's radio handling mishandles a numeric value. */}
                <RightButton
                  variant={right ? "contained" : "outlined"}
                  aria-pressed={right}
                  aria-label={`Answer ${letter}: ${right ? "right answer" : "mark as right"}`}
                  onClick={() => setValue("correctOption", i)}
                >
                  {right ? "✓ Right answer" : "Mark as right"}
                </RightButton>
              </Row>
            );
          })}
        </Group>

        {(fieldError ?? serverError) && (
          <Alert severity="error">{fieldError ?? serverError}</Alert>
        )}

        <Actions>
          {onDelete && (
            <DeleteButton
              color="error"
              disabled={busy}
              onClick={() => void onDeleteClick()}
            >
              Delete
            </DeleteButton>
          )}
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={isSubmitting}
            disabled={busy}
          >
            Save
          </Button>
        </Actions>
      </Form>
    </Modal>
  );
}
