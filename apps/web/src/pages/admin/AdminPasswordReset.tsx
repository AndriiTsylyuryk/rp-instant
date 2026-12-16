import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Typography } from "@mui/material";
import { NewPassword } from "@rp/shared";
import { isApiError } from "../../api/http";
import { requestPasswordResetApi, resetPasswordApi } from "../../api/auth";
import { AuthPage } from "../../components/AuthPage";
import { Card, ErrorIcon, Field, Stack } from "../../components/fanScreen.styles";
import { describeAuthError } from "../../lib/errorMessages";

const EmailFields = z.object({ email: z.email("Enter a valid email.") });

const PasswordFields = z
  .object({ password: NewPassword, repeat: z.string() })
  .refine((v) => v.password === v.repeat, {
    path: ["repeat"],
    message: "The passwords do not match.",
  });

/** "Forgot password?" of the manager cabinet: asks for the email, then, from the link in it, for the new password. */
export default function AdminPasswordReset() {
  const [params] = useSearchParams();
  const token = params.get("token");

  return <AuthPage>{token ? <NewPasswordForm token={token} /> : <EmailForm />}</AuthPage>;
}

/** Step 1: the address of the account. The answer is the same whether or not it has one. */
function EmailForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(EmailFields), defaultValues: { email: "" } });
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    try {
      await requestPasswordResetApi(email);
      setSentTo(email);
    } catch (err) {
      setError(describeAuthError(err));
    }
  });

  if (sentTo) {
    return (
      <Stack>
        <Typography variant="h1">Check your email.</Typography>
        <Card as="section">
          <p>
            If {sentTo} has an account, we sent a link to set a new password. It expires after a short while.
          </p>
          <Button size="medium" component={Link} to="/admin/login">
            Back to log in
          </Button>
        </Card>
      </Stack>
    );
  }

  const { ref, ...email } = register("email");
  return (
    <Stack>
      <Typography variant="h1">Reset your password.</Typography>
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Card onSubmit={(e) => void onSubmit(e)} noValidate>
        <p>Enter the email of your account and we will send you a link to set a new password.</p>
        <Field
          type="email"
          autoComplete="email"
          {...email}
          inputRef={ref}
          error={!!errors.email}
          helperText={errors.email?.message}
          placeholder="Email"
          slotProps={{ htmlInput: { "aria-label": "Email" } }}
        />
        <Button type="submit" variant="contained" loading={isSubmitting}>
          Send link
        </Button>
        <Button size="medium" component={Link} to="/admin/login">
          Back to log in
        </Button>
      </Card>
    </Stack>
  );
}

/** Step 2: the link of the email brings the token. Signing in again is on purpose: the reset signs every device out. */
function NewPasswordForm({ token }: { token: string }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(PasswordFields), defaultValues: { password: "", repeat: "" } });
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ password }) => {
    setError(null);
    try {
      await resetPasswordApi(token, password);
      setDone(true);
    } catch (err) {
      if (isApiError(err) && err.code === "invalid_reset_token") setExpired(true);
      else setError(describeAuthError(err));
    }
  });

  if (done) {
    return (
      <Stack>
        <Typography variant="h1">Password updated.</Typography>
        <Card as="section">
          <p>Log in with your new password.</p>
          <Button variant="contained" component={Link} to="/admin/login">
            Log in
          </Button>
        </Card>
      </Stack>
    );
  }

  if (expired) {
    return (
      <Stack>
        <Typography variant="h1">This link does not work.</Typography>
        <Card as="section">
          <p>It has expired or was used already. Ask for a new one.</p>
          <Button variant="contained" component={Link} to="/admin/reset-password">
            Send a new link
          </Button>
        </Card>
      </Stack>
    );
  }

  /** RHF props for an MUI field: ref, error text and accessible name. */
  function field(name: "password" | "repeat", label: string) {
    const { ref, ...props } = register(name);
    return {
      ...props,
      inputRef: ref,
      error: !!errors[name],
      helperText: errors[name]?.message,
      placeholder: label,
      slotProps: { htmlInput: { "aria-label": label } },
    };
  }

  return (
    <Stack>
      <Typography variant="h1">Set a new password.</Typography>
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Card onSubmit={(e) => void onSubmit(e)} noValidate>
        <Field type="password" autoComplete="new-password" {...field("password", "New password")} />
        <Field type="password" autoComplete="new-password" {...field("repeat", "Repeat new password")} />
        <Button type="submit" variant="contained" loading={isSubmitting}>
          Update password
        </Button>
      </Card>
    </Stack>
  );
}
