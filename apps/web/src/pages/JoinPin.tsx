import { useEffect } from "react";
import { useController, useForm } from "react-hook-form";
import { Navigate, useSearchParams } from "react-router-dom";
import { Alert } from "@mui/material";
import { useAuth } from "../auth/useAuth";
import { useJoinGame } from "../hooks/useJoinGame";
import { useT } from "../i18n";
import { cleanPin, PIN_LENGTH } from "../lib/pin";
import { shouldResumeGame } from "../lib/resumeGame";
import { ErrorIcon } from "../components/fanScreen.styles";
import { LimeButton } from "../components/LandingButton.styles";
import { PinBoxes } from "../components/PinBoxes";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { JoinContent, JoinPage, JoinStage, JoinTitle, PinCard } from "./JoinPin.styles";
import { Lead } from "./Landing.styles";

export default function JoinPin() {
  const { viewer } = useAuth();
  const [params] = useSearchParams();
  const t = useT();

  const fromLink = (params.get("code") ?? "").trim().toUpperCase();
  const { control, handleSubmit } = useForm({
    defaultValues: { code: fromLink },
  });
  const {
    field: { ref, onChange, ...codeField },
  } = useController({ name: "code", control });
  const { join: check, error, busy } = useJoinGame();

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

  return (
    <JoinPage>
      <SiteNav hideActions languageToggle />
      <JoinStage>
        <JoinContent>
          <JoinTitle>{t.join.title}</JoinTitle>
          <Lead>{t.join.lead}</Lead>
          <PinCard onSubmit={(e) => void onSubmit(e)}>
            <PinBoxes
              {...codeField}
              aria-label={t.join.pin}
              inputRef={ref}
              onChange={(e) => onChange(cleanPin(e.target.value))}
              invalid={!!error}
              required
              minLength={PIN_LENGTH}
            />
            {error && (
              <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
                {error}
              </Alert>
            )}
            <LimeButton
              type="submit"
              loading={busy}
              loadingPosition="end"
              endIcon={<span aria-hidden>→</span>}
            >
              {error ? t.join.tryAgain : t.join.join}
            </LimeButton>
          </PinCard>
        </JoinContent>
      </JoinStage>
      <SiteFooter />
    </JoinPage>
  );
}
