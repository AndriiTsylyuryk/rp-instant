import { useState } from "react";
import { Button } from "@mui/material";
import { skipLogin } from "../api/game";
import type { ServerPhase } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { isAuthCtaVisible } from "../lib/authCta";
import { Row } from "./AuthCta.styles";
import { AuthDialog } from "./AuthDialog";

export function AuthCta({ phase }: { phase: ServerPhase }) {
  const { viewer, refresh } = useAuth();
  const [dialog, setDialog] = useState<"login" | "signup" | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState(false);

  if (!viewer || !isAuthCtaVisible(viewer, phase) || skipped) {
    return null;
  }

  const canSkip = viewer.kind === "guest" && !viewer.participant.hasAccount;

  async function skip() {
    setSkipping(true);
    setError(false);
    try {
      await skipLogin();
      setSkipped(true);
      await refresh();
    } catch {
      setError(true);
    } finally {
      setSkipping(false);
    }
  }

  return (
    <Row>
      <Button
        size="medium"
        variant="outlined"
        onClick={() => setDialog("login")}
      >
        Log in
      </Button>
      <Button
        size="medium"
        variant="contained"
        onClick={() => setDialog("signup")}
      >
        Create account
      </Button>
      {canSkip && (
        <Button
          size="medium"
          variant="outlined"
          loading={skipping}
          onClick={() => void skip()}
        >
          No thanks
        </Button>
      )}
      {error && <p role="alert">Could not skip. Try again.</p>}

      {dialog && (
        <AuthDialog initialMode={dialog} onClose={() => setDialog(null)} />
      )}
    </Row>
  );
}
