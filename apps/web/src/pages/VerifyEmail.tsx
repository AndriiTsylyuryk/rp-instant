import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import { verifyEmailApi } from "../api/auth";
import { AuthPage } from "../components/AuthPage";
import { Card, Stack } from "../components/fanScreen.styles";
import { useT } from "../i18n";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const t = useT();
  const [status, setStatus] = useState<"loading" | "ok" | "failed">(
    token ? "loading" : "failed",
  );

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    verifyEmailApi(token).then(
      () => !cancelled && setStatus("ok"),
      () => !cancelled && setStatus("failed"),
    );
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <AuthPage>
      <Stack>
        <Card as="section" aria-live="polite">
          {status === "loading" && <p>{t.auth.verifying}</p>}
          {status === "ok" && (
            <>
              <p>{t.auth.verified}</p>
              <Button variant="contained" component={Link} to="/login">
                {t.logIn}
              </Button>
            </>
          )}
          {status === "failed" && (
            <>
              <p>{t.auth.verifyFailed}</p>
              <Button variant="outlined" component={Link} to="/login">
                {t.logIn}
              </Button>
            </>
          )}
        </Card>
      </Stack>
    </AuthPage>
  );
}
