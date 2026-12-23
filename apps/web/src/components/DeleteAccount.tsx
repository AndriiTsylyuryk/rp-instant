import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { deleteAccountApi } from "../api/account";
import { useAuth } from "../auth/useAuth";
import { useT } from "../i18n";
import { describeAccountError } from "../lib/errorMessages";
import { Card, CardTitle, Field, Muted } from "./fanScreen.styles";
import { GoogleButton } from "./GoogleButton";

export function DeleteAccount() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const t = useT();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, control } = useForm({
    defaultValues: { password: "" },
  });
  const password = useWatch({ control, name: "password" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(proof: { password: string } | { credential: string }) {
    setBusy(true);
    setError(null);
    try {
      await deleteAccountApi(proof);
      await refresh();
      navigate("/", { replace: true });
    } catch (err) {
      setError(describeAccountError(err));
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Button color="error" onClick={() => setOpen(true)}>
        {t.settings.deleteAccount}
      </Button>
    );
  }

  return (
    <Card
      sx={{ mt: 2 }}
      onSubmit={(e) => void handleSubmit(({ password }) => run({ password }))(e)}
    >
      <CardTitle>{t.settings.deleteAccount}</CardTitle>
      <Muted>{t.settings.deleteText}</Muted>
      <Field
        type="password"
        placeholder={t.password}
        autoComplete="current-password"
        slotProps={{ htmlInput: { "aria-label": t.password } }}
        {...register("password")}
      />
      <Button
        type="submit"
        color="error"
        variant="contained"
        loading={busy}
        disabled={password === ""}
      >
        {t.settings.deleteWithPassword}
      </Button>
      <GoogleButton
        onCredential={(credential) => void run({ credential })}
        onError={() => setError(t.googleUnavailable)}
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Button onClick={() => setOpen(false)}>{t.cancel}</Button>
    </Card>
  );
}
