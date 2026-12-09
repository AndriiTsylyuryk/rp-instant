import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { deleteAccountApi } from "../api/account";
import { useAuth } from "../auth/useAuth";
import { describeAccountError } from "../lib/errorMessages";
import { Card, CardTitle, Field, Muted } from "./fanScreen.styles";
import { GoogleButton } from "./GoogleButton";

export function DeleteAccount() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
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
        Delete account
      </Button>
    );
  }

  return (
    <Card
      sx={{ mt: 2 }}
      onSubmit={(e) => void handleSubmit(({ password }) => run({ password }))(e)}
    >
      <CardTitle>Delete account</CardTitle>
      <Muted>
        Your account and email will be permanently deleted. Nicknames and scores
        in past games stay in those games' results, no longer linked to you.
        Confirm with your password or with Google.
      </Muted>
      <Field
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        slotProps={{ htmlInput: { "aria-label": "Password" } }}
        {...register("password")}
      />
      <Button
        type="submit"
        color="error"
        variant="contained"
        loading={busy}
        disabled={password === ""}
      >
        Delete with password
      </Button>
      <GoogleButton
        onCredential={(credential) => void run({ credential })}
        onError={() => setError("Google sign-in is unavailable.")}
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Button onClick={() => setOpen(false)}>Cancel</Button>
    </Card>
  );
}
