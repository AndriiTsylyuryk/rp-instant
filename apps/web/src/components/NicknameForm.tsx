import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@mui/material";
import { Nickname } from "@rp/shared";
import { updateNicknameApi } from "../api/account";
import { useT } from "../i18n";
import { describeNicknameError } from "../lib/errorMessages";
import { Group, Label, SettingsField } from "../pages/Settings.styles";

type Props = {
  current: string;
  email: string;
  onSaved: () => Promise<void>;
};

const Fields = z.object({ nickname: Nickname });

/** The account card: a nickname that can change and the email (read-only). */
export function NicknameForm({ current, email, onSaved }: Props) {
  const t = useT();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(Fields),
    defaultValues: { nickname: current },
  });
  const typed = useWatch({ control, name: "nickname" });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ nickname }) => {
    setServerError(null);
    try {
      const saved = await updateNicknameApi(nickname);
      reset({ nickname: saved });
      await onSaved();
    } catch (err) {
      setServerError(describeNicknameError(err));
    }
  });

  const shown = errors.nickname ? t.nicknameRule : serverError;

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      noValidate
      style={{ display: "flex", flexDirection: "column", flex: 1 }}
    >
      <Group>
        <Label htmlFor="nickname">{t.nickname}</Label>
        <SettingsField
          id="nickname"
          {...register("nickname")}
          error={!!shown}
          helperText={shown}
          autoComplete="nickname"
          slotProps={{ htmlInput: { maxLength: 20 } }}
        />
        <Label htmlFor="email">{t.email}</Label>
        <SettingsField id="email" value={email} disabled />
      </Group>
      <Button
        type="submit"
        variant="contained"
        loading={isSubmitting}
        disabled={typed.trim() === current}
        sx={{ mt: "auto" }}
      >
        {t.settings.save}
      </Button>
    </form>
  );
}
