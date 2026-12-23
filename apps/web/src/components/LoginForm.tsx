import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Typography } from "@mui/material";
import { Nickname } from "@rp/shared";
import type { AuthCollection, Viewer } from "@rp/shared";
import { isApiError } from "../api/http";
import { useAuth } from "../auth/useAuth";
import { useT } from "../i18n";
import { describeAuthError } from "../lib/errorMessages";
import {
  completeGoogleSignup,
  loginWithGoogle,
  loginWithPassword,
  resendVerification,
  signUpFan,
} from "../auth/login";
import { GOOGLE_CLIENT_ID } from "../auth/google";
import { Card, CardTitle, ErrorIcon, Field, Stack } from "./fanScreen.styles";
import { GoogleButton } from "./GoogleButton";
import { Consent as ConsentLabel, Divider } from "./LoginForm.styles";

// The messages are the dictionary's, picked by the field (see `fieldError`).
const Email = z.email();
const Consent = z.boolean().refine((v) => v);

const LoginFields = z.object({
  email: Email,
  password: z.string().min(1),
});
const SignupFields = z.object({
  email: Email,
  password: z.string().min(8).max(71),
  nickname: Nickname,
  consent: Consent,
});
const GoogleFields = z.object({ nickname: Nickname, consent: Consent });

type FormValues = {
  email: string;
  password: string;
  nickname: string;
  consent: boolean;
};
type GoogleValues = { nickname: string; consent: boolean };

type PendingSignup = {
  signupToken: string;
  email: string;
  suggestedNickname: string;
};

type Props = {
  collection: AuthCollection;
  allowOAuth?: boolean;
  initialMode?: "login" | "signup";
  onDone: (viewer: Viewer) => void;
};

export function LoginForm({
  collection,
  allowOAuth = collection === "fans",
  initialMode = "login",
  onDone,
}: Props) {
  const { viewer, setViewer } = useAuth();
  const t = useT();
  // A guest who played keeps the nickname they chose when they sign up.
  const guestNickname =
    viewer?.kind === "guest" ? viewer.participant.nickname : "";
  const isFan = collection === "fans";

  const [mode, setMode] = useState(initialMode);
  const resolver: Resolver<FormValues> = (values, ctx, options) =>
    (
      zodResolver(
        mode === "signup" ? SignupFields : LoginFields,
      ) as unknown as Resolver<FormValues>
    )(values, ctx, options);
  const form = useForm<FormValues>({
    resolver,
    defaultValues: { email: "", password: "", nickname: "", consent: false },
  });
  const googleForm = useForm<GoogleValues>({
    resolver: zodResolver(GoogleFields) as Resolver<GoogleValues>,
    defaultValues: { nickname: "", consent: false },
  });
  const { resetField } = form;
  const lockedLook = guestNickname ? { "& input": { opacity: 0.6 } } : undefined;
  useEffect(() => {
    if (guestNickname) resetField("nickname", { defaultValue: guestNickname });
  }, [guestNickname, resetField]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingSignup | null>(null);
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  async function run(action: () => Promise<Viewer | null>) {
    setBusy(true);
    setError(null);
    try {
      const viewer = await action();
      if (viewer) {
        setViewer(viewer);
        onDone(viewer);
      }
    } catch (err) {
      if (isApiError(err) && err.code === "signup_expired") setPending(null);
      setError(describeAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  function onGoogleCredential(credential: string) {
    void run(async () => {
      const res = await loginWithGoogle(collection, credential);
      if (res.status === "ok") return res.viewer;
      setPending(res);
      googleForm.reset({
        nickname: guestNickname || res.suggestedNickname,
        consent: false,
      });
      return null;
    });
  }

  const onCompleteGoogle = googleForm.handleSubmit(({ nickname, consent }) => {
    if (!pending) return;
    return run(() =>
      completeGoogleSignup(pending.signupToken, nickname, consent),
    );
  });

  const onSubmit = form.handleSubmit(
    ({ email, password, nickname, consent }) =>
      run(async () => {
        if (mode === "signup") {
          await signUpFan(email, password, nickname, consent);
          setVerifyEmail(email);
          setResent(false);
          return null;
        }
        try {
          return await loginWithPassword(collection, email, password);
        } catch (err) {
          if (isApiError(err) && err.code === "email_not_verified") {
            setVerifyEmail(email);
            setResent(false);
            return null;
          }
          throw err;
        }
      }),
  );

  async function onResend() {
    if (!verifyEmail) return;
    setBusy(true);
    setError(null);
    try {
      await resendVerification(verifyEmail);
      setResent(true);
    } catch (err) {
      setError(describeAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  const errors = form.formState.errors;
  const googleErrors = googleForm.formState.errors;
  const serverError = error && (
    <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
      {error}
    </Alert>
  );

  function fieldError(name: "email" | "nickname" | "password") {
    const error = errors[name];
    if (!error) return undefined;
    if (name === "email") return t.auth.emailRule;
    if (name === "nickname") return t.nicknameRule;
    if (mode !== "signup") return t.auth.passwordRequired;
    return error.type === "too_big" ? t.auth.passwordTooLong : t.auth.passwordRule;
  }

  /** RHF props for an MUI field: ref, error text and accessible name. */
  function field(name: "email" | "nickname" | "password", label: string) {
    const { ref, ...props } = form.register(name);
    return {
      ...props,
      inputRef: ref,
      error: !!errors[name],
      helperText: fieldError(name),
      placeholder: label,
      slotProps: { htmlInput: { "aria-label": label } },
    };
  }

  if (verifyEmail) {
    return (
      <Stack>
        <Typography variant="h1">{t.auth.checkEmail}</Typography>
        {serverError}
        <Card as="section">
          <p>{t.auth.sentLink(verifyEmail)}</p>
          {resent && <p role="status">{t.auth.sentAgain}</p>}
          <Button
            variant="outlined"
            loading={busy}
            onClick={() => void onResend()}
          >
            {t.auth.resend}
          </Button>
          <Button
            size="medium"
            onClick={() => {
              setVerifyEmail(null);
              setMode("login");
              setError(null);
            }}
          >
            {t.auth.backToLogIn}
          </Button>
        </Card>
      </Stack>
    );
  }

  if (pending) {
    const { ref, ...nickname } = googleForm.register("nickname");
    return (
      <Stack>
        <Typography variant="h1">{t.auth.finish}</Typography>
        {serverError}
        <Card onSubmit={(e) => void onCompleteGoogle(e)} noValidate>
          <CardTitle>{pending.email}</CardTitle>
          <Field
            {...nickname}
            inputRef={ref}
            error={!!googleErrors.nickname}
            helperText={googleErrors.nickname && t.nicknameRule}
            placeholder={t.nickname}
            sx={lockedLook}
            slotProps={{
              htmlInput: {
                "aria-label": t.nickname,
                maxLength: 20,
                readOnly: !!guestNickname,
              },
            }}
          />
          <ConsentLabel>
            <input type="checkbox" {...googleForm.register("consent")} />
            {t.auth.consent}
          </ConsentLabel>
          {googleErrors.consent && (
            <Typography role="alert" color="error" variant="body2">
              {t.auth.consentRule}
            </Typography>
          )}
          <Button type="submit" variant="contained" loading={busy}>
            {t.auth.createAccount}
          </Button>
          <Button
            size="medium"
            onClick={() => {
              setPending(null);
              setError(null);
            }}
          >
            {t.cancel}
          </Button>
        </Card>
      </Stack>
    );
  }

  const signup = mode === "signup";

  return (
    <Stack>
      <Typography variant="h1">
        {isFan ? t.auth.fanTitle : t.auth.adminTitle}
      </Typography>
      {serverError}
      <Card onSubmit={(e) => void onSubmit(e)} noValidate>
        {allowOAuth && GOOGLE_CLIENT_ID && (
          <>
            <GoogleButton
              onCredential={onGoogleCredential}
              onError={() => setError(t.googleUnavailable)}
            />
            <Divider>{t.auth.or}</Divider>
          </>
        )}

        <Field type="email" autoComplete="email" {...field("email", t.email)} />
        {signup && (
          <Field
            {...field("nickname", t.nickname)}
            sx={lockedLook}
            slotProps={{
              htmlInput: {
                "aria-label": t.nickname,
                maxLength: 20,
                readOnly: !!guestNickname,
              },
            }}
          />
        )}
        <Field
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          {...field("password", t.password)}
        />

        {signup && (
          <ConsentLabel>
            <input type="checkbox" {...form.register("consent")} />
            {t.auth.consent}
          </ConsentLabel>
        )}
        {signup && errors.consent && (
          <Typography role="alert" color="error" variant="body2">
            {t.auth.consentRule}
          </Typography>
        )}

        <Button type="submit" variant="contained" loading={busy}>
          {signup ? t.auth.signUp : t.logIn}
        </Button>

        {isFan && (
          <Button
            size="medium"
            onClick={() => {
              form.clearErrors();
              setError(null);
              setMode(signup ? "login" : "signup");
            }}
          >
            {signup ? t.auth.haveAccount : t.createAccount}
          </Button>
        )}
        {!isFan && (
          <Button size="medium" component={Link} to="/admin/reset-password">
            {t.auth.forgot}
          </Button>
        )}
      </Card>
    </Stack>
  );
}
