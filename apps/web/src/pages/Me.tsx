import { Typography } from "@mui/material";
import { useAuth } from "../auth/useAuth";
import { RecentGames } from "../components/RecentGames";
import { useT } from "../i18n";

export default function Me() {
  const { viewer } = useAuth();
  const t = useT();
  if (viewer?.kind !== "fan") return null;

  return (
    <section>
      <Typography variant="h1">{t.me.niceOne(viewer.fan.nickname)}</Typography>
      <RecentGames />
    </section>
  );
}
