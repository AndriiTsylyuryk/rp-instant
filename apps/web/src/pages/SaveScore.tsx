import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { skipLogin } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { Bold } from "../i18n/Bold";
import { useT } from "../i18n";
import { formatPoints } from "../lib/format";
import kalevLogo from "../assets/bigbank-kalev.svg";
import { ClubLink, Lead, NotNow, Root, SupportCard } from "./SaveScore.styles";

type Props = {
  score: number;
  /** The game's club: Bigbank Kalev's fans also get the card of its supporters' circle. */
  clubId: string;
  onSkip: () => void;
};

// shortcut: one club's card, by its PocketBase id; make it a club setting if more clubs want one.
const BIGBANK_KALEV_CLUB_ID = "fl5d9uxqnfz6t14";
const SISERING_URL = "https://bckalev.ee/toeta/";

/** The step after the final table: a guest is asked to save the score. */
export function SaveScore({ score, clubId, onSkip }: Props) {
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

      {clubId === BIGBANK_KALEV_CLUB_ID && (
        <SupportCard>
          <img src={kalevLogo} alt="Bigbank Kalev" width={64} height={64} />
          <div>
            <h2>{t.save.sisering.title}</h2>
            <p>{t.save.sisering.text}</p>
            <a href={SISERING_URL} target="_blank" rel="noopener">
              {t.save.sisering.link} <span aria-hidden>→</span>
            </a>
          </div>
        </SupportCard>
      )}

      {/* A new tab, so the fan keeps this screen and can still save the score. */}
      <ClubLink to="/clubs" target="_blank" rel="noopener">
        {t.save.clubLink} <span aria-hidden>→</span>
      </ClubLink>
    </Root>
  );
}
