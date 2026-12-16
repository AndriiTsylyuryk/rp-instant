import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import { verifyEmailApi } from "../api/auth";
import { AuthPage } from "../components/AuthPage";
import { Card, Stack } from "../components/fanScreen.styles";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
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
          {status === "loading" && <p>Verifying…</p>}
          {status === "ok" && (
            <>
              <p>Email verified. You can log in now.</p>
              <Button variant="contained" component={Link} to="/login">
                Log in
              </Button>
            </>
          )}
          {status === "failed" && (
            <>
              <p>This link is invalid or expired. Log in to get a new one.</p>
              <Button variant="outlined" component={Link} to="/login">
                Log in
              </Button>
            </>
          )}
        </Card>
      </Stack>
    </AuthPage>
  );
}
