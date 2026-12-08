import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Typography } from "@mui/material";
import { joinGame, lookupGame } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { describeJoinError } from "../lib/errorMessages";
import { shouldResumeGame } from "../lib/resumeGame";
import { Card, ErrorIcon, Muted, Stack } from "../components/fanScreen.styles";
import { PinInput } from "./JoinPin.styles";

export default function JoinPin() {
  const { viewer, refresh } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const fromLink = (params.get("code") ?? "").trim().toUpperCase();
  const { register, handleSubmit } = useForm({
    defaultValues: { code: fromLink },
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const check = useCallback(
    async (value: string, replace: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const pin = value.trim().toUpperCase();
        const game = await lookupGame(pin);
        
        if (viewer?.kind === "fan") {
          const nick = viewer.fan.nickname.trim();
          if (nick) {
            await joinGame(pin, nick);
            await refresh();
            navigate("/play", { replace: true });
            return;
          }
        }

        navigate("/join/name", {
          state: { code: pin, title: game.title },
          replace,
        });
      } catch (err) {
        setError(describeJoinError(err));
      } finally {
        setBusy(false);
      }
    },
    [navigate, viewer, refresh],
  );

  useEffect(() => {
    if (fromLink) {
      void check(fromLink, true);
    }
  }, [fromLink, check]);

  if (viewer?.kind === "manager") {
    return <Navigate to="/admin" replace />;
  }
  if (viewer && shouldResumeGame(viewer)) {
    return <Navigate to="/play" replace />;
  }

  const onSubmit = handleSubmit(({ code }) => check(code, false));
  const { ref, ...codeField } = register("code", {
    setValueAs: (v: string) => v.toUpperCase(),
  });

  return (
    <Stack>
      <Typography variant="h1">Enter the game PIN.</Typography>
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Card onSubmit={(e) => void onSubmit(e)}>
        <PinInput
          {...codeField}
          inputRef={ref}
          error={!!error}
          required
          fullWidth
          autoComplete="off"
          inputProps={{
            "aria-label": "Game PIN",
            autoCapitalize: "characters",
            maxLength: 12,
            spellCheck: false,
          }}
        />
        <Button
          type="submit"
          variant="contained"
          loading={busy}
          loadingPosition="end"
          endIcon={<span aria-hidden>→</span>}
        >
          {error ? "Try again" : "Join the game"}
        </Button>
        {!error && <Muted sx={{ textAlign: "center" }}>It's on the big screen.</Muted>}
      </Card>
    </Stack>
  );
}
