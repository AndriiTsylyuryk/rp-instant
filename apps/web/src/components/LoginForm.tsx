import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import { Nickname } from "@rp/shared";
import type { AuthCollection, Viewer } from "@rp/shared";
import { isApiError } from "../api/http";
import { useAuth } from "../auth/useAuth";
import { describeAuthError } from "../lib/errorMessages";
import {
  completeGoogleSignup,
  loginWithGoogle,
  loginWithPassword,
  resendVerification,
  signUpFan,
} from "../auth/login";
import { GoogleButton } from "./GoogleButton";

const Email = z.email("Enter a valid email.");
const Consent = z
  .boolean()
  .refine((v) => v, "Please agree to the processing of personal data.");

const LoginFields = z.object({
  email: Email,
  password: z.string().min(1, "Enter your password."),
});
const SignupFields = z.object({
  email: Email,
  password: z.string().min(8, "Password must be at least 8 characters.").max(71),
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
  const { setViewer } = useAuth();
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
      googleForm.reset({ nickname: res.suggestedNickname, consent: false });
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

  const formErrors = form.formState.errors;
  const fieldError =
    formErrors.email?.message ??
    formErrors.nickname?.message ??
    formErrors.password?.message ??
    formErrors.consent?.message;

  if (verifyEmail) {
    return (
      <div className="form">
        <h2>Check your email</h2>
        <p>
          We sent a verification link to {verifyEmail}. Open it, then log in.
        </p>
        {resent && <p>Link sent again.</p>}
        {error && <p role="alert">{error}</p>}
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() => void onResend()}
        >
          Resend email
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setVerifyEmail(null);
            setMode("login");
            setError(null);
          }}
        >
          Back to log in
        </button>
      </div>
    );
  }

  if (pending) {
    return (
      <form className="form" onSubmit={(e) => void onCompleteGoogle(e)} noValidate>
        <h2>Finish signing up</h2>
        <p>{pending.email}</p>
        <input
          placeholder="Nickname"
          maxLength={20}
          {...googleForm.register("nickname")}
        />
        <label>
          <input type="checkbox" {...googleForm.register("consent")} /> I consent
          to the processing of personal data
        </label>
        {(googleForm.formState.errors.nickname?.message ??
          googleForm.formState.errors.consent?.message ??
          error) && (
            <p role="alert">
              {googleForm.formState.errors.nickname?.message ??
                googleForm.formState.errors.consent?.message ??
                error}
            </p>
          )}
        <button className="btn primary" disabled={busy}>
          Create account
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setPending(null);
            setError(null);
          }}
        >
          Cancel
        </button>
      </form>
    );
  }

  return (
    <form className="form" onSubmit={(e) => void onSubmit(e)} noValidate>
      <h2>{mode === "signup" ? "Create account" : "Log in"}</h2>

      {allowOAuth && (
        <GoogleButton
          onCredential={onGoogleCredential}
          onError={() => setError("Google sign-in is unavailable.")}
        />
      )}

      <input
        type="email"
        placeholder="Email"
        autoComplete="email"
        {...form.register("email")}
      />
      {mode === "signup" && (
        <input
          placeholder="Nickname"
          maxLength={20}
          {...form.register("nickname")}
        />
      )}
      <input
        type="password"
        placeholder="Password"
        autoComplete={mode === "signup" ? "new-password" : "current-password"}
        {...form.register("password")}
      />

      {mode === "signup" && (
        <label>
          <input type="checkbox" {...form.register("consent")} /> I consent to
          the processing of personal data
        </label>
      )}

      {(fieldError ?? error) && <p role="alert">{fieldError ?? error}</p>}

      <button className="btn primary" disabled={busy}>
        {mode === "signup" ? "Sign up" : "Log in"}
      </button>

      {isFan && (
        <button
          type="button"
          className="link"
          onClick={() => setMode(mode === "signup" ? "login" : "signup")}
        >
          {mode === "signup" ? "Already have an account? Log in" : "No account? Sign up"}
        </button>
      )}
    </form>
  );
}
