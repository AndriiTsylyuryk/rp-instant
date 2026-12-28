import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Alert, Button } from "@mui/material";
import { QUESTION_OPTION_COUNT, QuestionFields, shuffleAnswers } from "@rp/shared";
import { TOPICS } from "../api/admin";
import type { QuestionDraft, Topic } from "../api/admin";
import { ruleText, useT } from "../i18n";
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
  const tt = useT();
  const { admin } = tt;
  const t = admin.question;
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
    ruleText(tt, errors.text?.message) ??
    (errors.correctOption ? t.selectCorrect : undefined) ??
    ruleText(
      tt,
      errors.options?.message ??
        errors.options?.root?.message ??
        errors.options?.find?.((o) => o?.message)?.message,
    );

  // MUI's TextField takes the DOM node as `inputRef`, not `ref`.
  const input = (name: "text" | `options.${number}`) => {
    const { ref, ...rest } = register(name);
    return { ...rest, inputRef: ref };
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const typed = { ...initial, ...values };
    try {
      // A new question's answers are shuffled once, or its right answer would mostly be A (the
      // default, and the one people type first); an edit keeps the order the manager sees.
      await onSave(initial ? typed : shuffleAnswers(typed), topicValue);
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
            <Caps htmlFor="question-topic">{t.topic}</Caps>
            <Field
              id="question-topic"
              select
              value={topicValue}
              onChange={(e) => setTopicValue(e.target.value as Topic)}
              slotProps={{ select: { native: true } }}
            >
              {TOPICS.map((value) => (
                <option key={value} value={value}>
                  {admin.topics[value]}
                </option>
              ))}
            </Field>
          </Group>
        )}

        <QuestionField
          multiline
          fullWidth
          placeholder={t.question}
          {...input("text")}
          slotProps={{ htmlInput: { maxLength: 300, "aria-label": t.question } }}
        />

        <Group role="group" aria-labelledby="question-answers">
          <AnswersHead>
            <Caps as="span" id="question-answers">
              {t.answersAlways(QUESTION_OPTION_COUNT)}
            </Caps>
            <p>{t.answersHint}</p>
          </AnswersHead>
          {Array.from({ length: QUESTION_OPTION_COUNT }, (_, i) => {
            const letter = String.fromCharCode(65 + i);
            const right = correct === i;
            return (
              <Row key={i} data-right={right || undefined}>
                <Letter aria-hidden>{letter}</Letter>
                <Field
                  placeholder={t.answer(letter)}
                  {...input(`options.${i}`)}
                  slotProps={{
                    htmlInput: { maxLength: 100, "aria-label": t.answer(letter) },
                  }}
                />
                {/* Controlled: RHF's radio handling mishandles a numeric value. */}
                <RightButton
                  variant={right ? "contained" : "outlined"}
                  aria-pressed={right}
                  aria-label={t.rightAria(letter, right)}
                  onClick={() => setValue("correctOption", i)}
                >
                  {right ? t.rightAnswer : t.markRight}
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
              {admin.delete}
            </DeleteButton>
          )}
          <Button variant="outlined" onClick={onClose}>
            {admin.cancel}
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={isSubmitting}
            disabled={busy}
          >
            {admin.save}
          </Button>
        </Actions>
      </Form>
    </Modal>
  );
}
