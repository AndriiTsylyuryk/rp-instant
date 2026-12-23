import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Viewer } from "@rp/shared";
import { fetchViewer, logout } from "../api/auth";
import { setSessionExpiredHandler } from "../api/http";
import { useT } from "../i18n";
import { AuthContext } from "./AuthContext";
import type { AuthContextValue } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [failed, setFailed] = useState(false);
  const t = useT();

  const refresh = useCallback(async () => {
    try {
      setViewer(await fetchViewer());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      void refresh();
    });
    return () => setSessionExpiredHandler(null);
  }, [refresh]);

  const signOut = useCallback(async () => {
    await logout();
    await refresh();
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      viewer,
      loading: viewer === null && !failed,
      failed,
      refresh,
      setViewer,
      signOut,
    }),
    [viewer, failed, refresh, signOut],
  );

  if (failed && viewer === null) {
    return (
      <div className="page center">
        <p>{t.noConnection}</p>
        <button className="btn" onClick={() => void refresh()}>
          {t.join.tryAgain}
        </button>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
