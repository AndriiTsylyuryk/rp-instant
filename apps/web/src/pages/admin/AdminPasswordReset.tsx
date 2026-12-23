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
import { ruleText, useT } from "../../i18n";
import { describeAuthError } from "../../lib/errorMessages";

const EmailFields = z.object({ email: z.email() });

const PasswordFields = z
  .object({ password: NewPassword, repeat: z.string() })
  .refine((v) => v.password === v.repeat, {
    path: ["repeat"],
    message: "passwords_differ",
  });

/** "Forgot password?" of the manager cabinet: asks for the email, then, from the link in it, for the new password. */
export default function AdminPasswordReset() {
  const [params] = useSearchParams();
  const token = params.get("token");

  return <AuthPage>{token ? <NewPasswordForm token={token} /> : <EmailForm />}</AuthPage>;
}

/** Step 1: the address of the account. The answer is the same whether or not it has one. */
function EmailForm() {
  const t = useT();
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
        <Typography variant="h1">{t.auth.checkEmail}</Typography>
        <Card as="section">
          <p>{t.admin.reset.ifAccount(sentTo)}</p>
          <Button size="medium" component={Link} to="/admin/login">
            {t.auth.backToLogIn}
          </Button>
        </Card>
      </Stack>
    );
  }

  const { ref, ...email } = register("email");
  return (
    <Stack>
      <Typography variant="h1">{t.admin.reset.title}</Typography>
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Card onSubmit={(e) => void onSubmit(e)} noValidate>
        <p>{t.admin.reset.text}</p>
        <Field
          type="email"
          autoComplete="email"
          {...email}
          inputRef={ref}
          error={!!errors.email}
          helperText={errors.email && t.auth.emailRule}
          placeholder={t.email}
          slotProps={{ htmlInput: { "aria-label": t.email } }}
        />
        <Button type="submit" variant="contained" loading={isSubmitting}>
          {t.admin.reset.send}
        </Button>
        <Button size="medium" component={Link} to="/admin/login">
          {t.auth.backToLogIn}
        </Button>
      </Card>
    </Stack>
  );
}

/** Step 2: the link of the email brings the token. Signing in again is on purpose: the reset signs every device out. */
function NewPasswordForm({ token }: { token: string }) {
  const t = useT();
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
        <Typography variant="h1">{t.admin.reset.updated}</Typography>
        <Card as="section">
          <p>{t.admin.reset.logInNew}</p>
          <Button variant="contained" component={Link} to="/admin/login">
            {t.logIn}
          </Button>
        </Card>
      </Stack>
    );
  }

  if (expired) {
    return (
      <Stack>
        <Typography variant="h1">{t.admin.reset.broken}</Typography>
        <Card as="section">
          <p>{t.admin.reset.brokenText}</p>
          <Button variant="contained" component={Link} to="/admin/reset-password">
            {t.admin.reset.sendNew}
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
      helperText: ruleText(t, errors[name]?.message),
      placeholder: label,
      slotProps: { htmlInput: { "aria-label": label } },
    };
  }

  return (
    <Stack>
      <Typography variant="h1">{t.admin.reset.setNew}</Typography>
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Card onSubmit={(e) => void onSubmit(e)} noValidate>
        <Field type="password" autoComplete="new-password" {...field("password", t.admin.reset.newPassword)} />
        <Field type="password" autoComplete="new-password" {...field("repeat", t.admin.reset.repeat)} />
        <Button type="submit" variant="contained" loading={isSubmitting}>
          {t.admin.reset.update}
        </Button>
      </Card>
    </Stack>
  );
}
