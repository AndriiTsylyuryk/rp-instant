import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { skipLogin } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { CONTACT_EMAIL } from "../lib/contact";
import { Bold } from "../i18n/Bold";
import { useT } from "../i18n";
import { formatPoints } from "../lib/format";
import { ClubButton, ClubCard, Eyebrow, Lead, NotNow, Root } from "./SaveScore.styles";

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

      <ClubCard>
        <Eyebrow>{t.forClubs}</Eyebrow>
        <h2>{t.save.clubTitle}</h2>
        <p>{t.save.clubLead}</p>
        <ClubButton
          size="small"
          variant="contained"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          {t.getInTouch} <span aria-hidden>&nbsp;→</span>
        </ClubButton>
      </ClubCard>

      {error && <Alert severity="error">{t.save.skipFailed}</Alert>}
      {canSkip && (
        <NotNow loading={skipping} onClick={() => void skip()}>
          {t.save.notNow}
        </NotNow>
      )}
    </Root>
  );
}
