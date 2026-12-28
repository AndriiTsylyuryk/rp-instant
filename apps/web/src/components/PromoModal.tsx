import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, Button } from "@mui/material";
import { LOGO_TYPES, MAX_LOGO_BYTES, PromoFields, QUESTION_OPTION_COUNT } from "@rp/shared";
import type { AdminPromo, PromoSave } from "../api/admin";
import { ruleText, useT } from "../i18n";
import { describeAdminError } from "../lib/adminErrors";
import { optionLetter } from "../lib/format";
import { Modal } from "./Modal";
import { Actions, Caps, Field, Group, Note } from "./Modal.styles";
import { AnswersHead, Form, Letter, QuestionField } from "./QuestionModal.styles";
import { AnswerRow, LogoButton, RemoveLogo, SponsorRow } from "./PromoModal.styles";
import { LogoPlate } from "./SponsorPill.styles";

type Props = {
  title: string;
  initial?: AdminPromo;
  /** Saves it on the server; a thrown error stays in the modal. */
  onSave: (promo: Omit<PromoSave, "id">) => Promise<void>;
  onClose: () => void;
};

type FormValues = { text: string; options: string[]; sponsorName: string };
/** undefined: the saved logo stays; null: it goes; otherwise the new file. */
type Logo = PromoSave["logo"];

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Write or edit a promo question: four answers, none right, and an optional sponsor. */
export function PromoModal({ title, initial, onSave, onClose }: Props) {
  const tt = useT();
  const { admin } = tt;
  const t = admin.promo;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(PromoFields),
    defaultValues: {
      text: initial?.text ?? "",
      options: initial?.options ?? Array.from({ length: QUESTION_OPTION_COUNT }, () => ""),
      sponsorName: initial?.sponsorName ?? "",
    },
  });
  const [logo, setLogo] = useState<Logo>(undefined);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const rule = t.logoRule(MAX_LOGO_BYTES / 1024);

  const preview = logo ? `data:${logo.type};base64,${logo.data}` : logo === null ? null : initial?.logoUrl;
  const fieldError = ruleText(
    tt,
    errors.text?.message ??
      errors.options?.message ??
      errors.options?.root?.message ??
      errors.options?.find?.((o) => o?.message)?.message,
  );

  // MUI's TextField takes the DOM node as `inputRef`, not `ref`.
  const input = (name: "text" | "sponsorName" | `options.${number}`) => {
    const { ref, ...rest } = register(name);
    return { ...rest, inputRef: ref };
  };

  async function pick(picked: File) {
    // The server checks again; this only saves a round trip with a file it would refuse.
    if (!(picked.type in LOGO_TYPES) || picked.size > MAX_LOGO_BYTES) {
      setLogoError(rule);
      return;
    }
    setLogoError(null);
    setLogo({ type: picked.type, data: await readBase64(picked) });
  }

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await onSave({ ...values, ...(logo !== undefined && { logo }) });
    } catch (err) {
      setServerError(describeAdminError(err));
    }
  });

  return (
    <Modal title={title} eyebrow={t.eyebrow} onClose={onClose}>
      <Form onSubmit={onSubmit} noValidate>
        <QuestionField
          multiline
          fullWidth
          placeholder={admin.question.question}
          {...input("text")}
          slotProps={{ htmlInput: { maxLength: 300, "aria-label": admin.question.question } }}
        />

        <Group role="group" aria-labelledby="promo-answers">
          <AnswersHead>
            <Caps as="span" id="promo-answers">
              {admin.question.answersAlways(QUESTION_OPTION_COUNT)}
            </Caps>
            <p>{t.answersHint}</p>
          </AnswersHead>
          {Array.from({ length: QUESTION_OPTION_COUNT }, (_, i) => {
            const label = admin.question.answer(optionLetter(i));
            return (
              <AnswerRow key={i}>
                <Letter aria-hidden>{optionLetter(i)}</Letter>
                <Field
                  placeholder={label}
                  {...input(`options.${i}`)}
                  slotProps={{ htmlInput: { maxLength: 100, "aria-label": label } }}
                />
              </AnswerRow>
            );
          })}
        </Group>

        <Group role="group" aria-labelledby="promo-sponsor">
          <Caps as="span" id="promo-sponsor">
            {t.sponsor}
          </Caps>
          <SponsorRow>
            <QuestionField
              placeholder={t.sponsorName}
              {...input("sponsorName")}
              slotProps={{ htmlInput: { maxLength: 60, "aria-label": t.sponsorName } }}
            />
            <LogoButton onClick={() => file.current?.click()}>
              {preview && (
                <LogoPlate>
                  <img src={preview} alt={t.logo} />
                </LogoPlate>
              )}
              {preview ? t.replace : t.upload}
            </LogoButton>
            {preview && (
              <RemoveLogo variant="text" onClick={() => setLogo(null)}>
                {t.removeLogo}
              </RemoveLogo>
            )}
            <input
              ref={file}
              hidden
              type="file"
              accept={Object.keys(LOGO_TYPES).join(",")}
              aria-label={t.logo}
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = "";
                if (picked) void pick(picked);
              }}
            />
          </SponsorRow>
          <Note>{t.logoHint}</Note>
          {/* Its own place: a form error left from an earlier save must not hide it. */}
          {logoError && <Alert severity="error">{logoError}</Alert>}
        </Group>

        {(fieldError ?? serverError) && (
          <Alert severity="error">{fieldError ?? serverError}</Alert>
        )}

        <Actions>
          <Button variant="outlined" onClick={onClose}>
            {admin.cancel}
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting}>
            {admin.save}
          </Button>
        </Actions>
      </Form>
    </Modal>
  );
}
