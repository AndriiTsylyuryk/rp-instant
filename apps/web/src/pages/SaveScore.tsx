import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { skipLogin } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { Bold } from "../i18n/Bold";
import { useT } from "../i18n";
import { formatPoints } from "../lib/format";
import { ClubLink, Lead, NotNow, Root } from "./SaveScore.styles";

type Props = {
  score: number;
  onSkip: () => void;
};

/** The step after the final table: a guest is asked to save the score. */
export function SaveScore({ score, onSkip }: Props) {
  const { viewer, refresh } = useAuth();
  const t = useT();
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState(false);

  const guest = viewer?.kind === "guest" ? viewer.participant : null;
  // A score already linked to an account only needs a log in.
  const canSkip = !!guest && !guest.hasAccount;

  async function skip() {
    setSkipping(true);
    setError(false);
    try {
      await skipLogin();
      onSkip();
      await refresh();
    } catch {
      setError(true);
    } finally {
      setSkipping(false);
    }
  }

  return (
    <Root>
      <Typography variant="h1">{t.save.title}</Typography>
      <Lead>
        <Bold text={t.save.lead(formatPoints(score))} />
      </Lead>
      <Button
        variant="contained"
        component={Link}
        to={`/login?mode=${guest?.hasAccount ? "login" : "signup"}`}
      >
        {t.save.save} <span aria-hidden>&nbsp;→</span>
      </Button>

      {error && <Alert severity="error">{t.save.skipFailed}</Alert>}
      {canSkip && (
        <NotNow loading={skipping} onClick={() => void skip()}>
          {t.save.notNow}
        </NotNow>
      )}

      {/* A new tab, so the fan keeps this screen and can still save the score. */}
      <ClubLink to="/clubs" target="_blank" rel="noopener">
        {t.save.clubLink} <span aria-hidden>→</span>
      </ClubLink>
    </Root>
  );
}
