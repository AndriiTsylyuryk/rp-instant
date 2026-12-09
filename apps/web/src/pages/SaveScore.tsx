import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { skipLogin } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { formatPoints } from "../lib/format";
import { ClubButton, ClubCard, Eyebrow, Lead, NotNow, Root } from "./SaveScore.styles";

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL;

type Props = {
  score: number;
  onSkip: () => void;
};

/** The step after the final table: a guest is asked to save the score. */
export function SaveScore({ score, onSkip }: Props) {
  const { viewer, refresh } = useAuth();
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
      <Typography variant="h1">Don't lose this score.</Typography>
      <Lead>
        Sign up to keep tonight's <strong>{formatPoints(score)} points</strong>{" "}
        and <strong>see all your games in one place</strong> next time you play.
      </Lead>
      <Button
        variant="contained"
        component={Link}
        to={`/login?mode=${guest?.hasAccount ? "login" : "signup"}`}
        state={{ from: "/play" }}
      >
        Save my score <span aria-hidden>&nbsp;→</span>
      </Button>

      {CONTACT_EMAIL && (
        <ClubCard>
          <Eyebrow>For clubs</Eyebrow>
          <h2>Want RP Instant at your games?</h2>
          <p>Run your own halftime quiz. Free pilot, no contract.</p>
          <ClubButton
            size="small"
            variant="contained"
            href={`mailto:${CONTACT_EMAIL}`}
          >
            Get in touch <span aria-hidden>&nbsp;→</span>
          </ClubButton>
        </ClubCard>
      )}

      {error && <Alert severity="error">Could not skip. Try again.</Alert>}
      {canSkip && (
        <NotNow loading={skipping} onClick={() => void skip()}>
          Not now
        </NotNow>
      )}
    </Root>
  );
}
