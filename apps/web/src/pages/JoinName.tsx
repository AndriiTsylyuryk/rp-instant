import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils"; // ships with @mui/material
import { Nickname } from "@rp/shared";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { joinGame } from "../api/game";
import { useAuth } from "../auth/useAuth";
import {
  Card,
  CardTitle,
  Cards,
  ErrorIcon,
  Field,
  Muted,
  Stack,
  SuccessIcon,
} from "../components/fanScreen.styles";
import { LoginForm } from "../components/LoginForm";
import { useT } from "../i18n";
import { describeJoinError } from "../lib/errorMessages";
import { shouldResumeGame } from "../lib/resumeGame";
import { AuthScreen } from "./JoinName.styles";

const Fields = z.object({ nickname: Nickname });

type NameState = {
  code?: string;
  title?: string;
  /** Set while the log in / sign up screen is open, so browser "Back" closes it. */
  auth?: "login" | "signup";
} | null;

export default function JoinName() {
  const { viewer, refresh } = useAuth();
  const navigate = useNavigate();
  const state = useLocation().state as NameState;
  const t = useT();

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const code = state?.code ?? null;
  const viewerNick = viewer?.kind === "fan" ? viewer.fan.nickname : "";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(Fields),
    // The viewer may load after the first render; keep what the user typed.
    values: { nickname: viewerNick },
    resetOptions: { keepDirtyValues: true },
  });

  useEffect(() => {
    if (!code || viewer?.kind !== "fan") return;
    const nick = viewer.fan.nickname.trim();
    if (!nick) return;

    let cancelled = false;
    setBusy(true);
    setError(null);
    joinGame(code, nick)
      .then(() => refresh())
      .then(() => navigate("/play", { replace: true }))
      .catch((err) => {
        if (cancelled) return;
        setError(describeJoinError(err));
        setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [code, viewer, navigate, refresh]);

  if (!code) {
    return <Navigate to="/join" replace />;
  }
  if (viewer?.kind === "manager") {
    return <Navigate to="/admin" replace />;
  }
  if (viewer && shouldResumeGame(viewer)) {
    return <Navigate to="/play" replace />;
  }

  // A fan with a nickname: join straight away and show a note instead of the form.
  if (viewer?.kind === "fan" && viewer.fan.nickname.trim() && !error) {
    return <Muted role="status">{t.join.joining}</Muted>;
  }

  const onSubmit = handleSubmit(async ({ nickname }) => {
    setBusy(true);
    setError(null);
    try {
      await joinGame(code!, nickname);
      await refresh();
      navigate("/play");
    } catch (err) {
      setError(describeJoinError(err));
    } finally {
      setBusy(false);
    }
  });

  const isFan = viewer?.kind === "fan";

  const openAuth = (auth: "login" | "signup") =>
    navigate(".", { state: { ...state, auth } });

  // After logging in the viewer is a fan, and the effect above joins the game.
  if (state?.auth && !isFan) {
    return (
      <AuthScreen>
        <LoginForm
          collection="fans"
          initialMode={state.auth}
          onDone={() => {}}
        />
        <Button
          size="medium"
          startIcon={<span aria-hidden>←</span>}
          sx={{ alignSelf: "center", color: "text.secondary" }}
          onClick={() => navigate(-1)}
        >
          {t.back}
        </Button>
      </AuthScreen>
    );
  }

  const { ref, ...nicknameField } = register("nickname");

  return (
    <Stack>
      <Typography variant="h1" sx={visuallyHidden}>
        {state?.title ?? t.join.join}
      </Typography>
      {error ? (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      ) : (
        <Alert
          severity="success"
          role="status"
          icon={<SuccessIcon aria-hidden>✓</SuccessIcon>}
        >
          {t.join.pinAccepted}
        </Alert>
      )}

      <Cards>
        <Card onSubmit={(e) => void onSubmit(e)} noValidate>
          <CardTitle>{isFan ? t.join.chooseNickname : t.join.asGuest}</CardTitle>
          <Field
            {...nicknameField}
            inputRef={ref}
            error={!!errors.nickname}
            helperText={errors.nickname && t.nicknameRule}
            placeholder={t.join.nicknameHint}
            autoComplete="nickname"
            slotProps={{
              htmlInput: { "aria-label": t.nickname, maxLength: 20 },
            }}
          />
          <Button type="submit" variant="outlined" loading={busy}>
            {isFan ? t.join.play : t.join.playAsGuest}
          </Button>
        </Card>

        {!isFan && (
          <Card as="section">
            <div>
              <CardTitle>{t.logIn}</CardTitle>
              <Muted sx={{ mt: 0.75 }}>{t.join.logInLead}</Muted>
            </div>
            <Button
              variant="contained"
              endIcon={<span aria-hidden>→</span>}
              onClick={() => openAuth("login")}
            >
              {t.logIn}
            </Button>
            <Button size="medium" onClick={() => openAuth("signup")}>
              {t.createAccount}
            </Button>
          </Card>
        )}
      </Cards>
    </Stack>
  );
}
