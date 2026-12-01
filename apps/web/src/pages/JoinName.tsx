import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Nickname } from "@rp/shared";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { joinGame } from "../api/game";
import { useAuth } from "../auth/useAuth";
import { AuthCta } from "../components/AuthCta";
import { describeJoinError } from "../lib/errorMessages";
import { shouldResumeGame } from "../lib/resumeGame";

const Fields = z.object({ nickname: Nickname });

type NameState = { code?: string; title?: string } | null;

export default function JoinName() {
  const { viewer, refresh } = useAuth();
  const navigate = useNavigate();
  const state = useLocation().state as NameState;

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const code = state?.code ?? null;
  const viewerNick = viewer?.kind === "fan" ? viewer.fan.nickname : "";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(Fields),
    // The viewer may load after the first render; keep what the user typed.
    values: { nickname: viewerNick },
    resetOptions: { keepDirtyValues: true },
  });

  useEffect(() => {
    if (!code || viewer?.kind !== "fan") return;
    const nick = viewer.fan.nickname.trim();
    if (!nick) return;

    let cancelled = false;
    setBusy(true);
    setError(null);
    joinGame(code, nick)
      .then(() => refresh())
      .then(() => navigate("/play", { replace: true }))
      .catch((err) => {
        if (cancelled) return;
        setError(describeJoinError(err));
        setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [code, viewer, navigate, refresh]);

  if (!code) {
    return <Navigate to="/join" replace />;
  }
  if (viewer?.kind === "manager") {
    return <Navigate to="/admin" replace />;
  }
  if (viewer && shouldResumeGame(viewer)) {
    return <Navigate to="/play" replace />;
  }

  // Фан із нікнеймом: приєднуємося, показуємо замітку замість форми.
  if (viewer?.kind === "fan" && viewer.fan.nickname.trim() && !error) {
    return (
      <div className="page center">
        <p>Приєднуємося до гри…</p>
      </div>
    );
  }

  const onSubmit = handleSubmit(async ({ nickname }) => {
    setBusy(true);
    setError(null);
    try {
      await joinGame(code!, nickname);
      await refresh();
      navigate("/play");
    } catch (err) {
      setError(describeJoinError(err));
    } finally {
      setBusy(false);
    }
  });

  return (
    <div>
      <form className="form" onSubmit={(e) => void onSubmit(e)} noValidate>
        <h1>{state?.title ?? "Join game"}</h1>
        <input
          placeholder="Nickname (5–20 characters)"
          maxLength={20}
          autoComplete="nickname"
          {...register("nickname")}
        />
        {(errors.nickname?.message ?? error) && (
          <p role="alert">{errors.nickname?.message ?? error}</p>
        )}
        <button className="btn primary" disabled={busy}>
          {viewer?.kind === "fan" ? "Play" : "Play as guest"}
        </button>
      </form>

      <AuthCta phase={{ type: "lobby" }} />
    </div>
  );
}
