import { Typography } from "@mui/material";
import { useAuth } from "../auth/useAuth";
import { RecentGames } from "../components/RecentGames";

export default function Me() {
  const { viewer } = useAuth();
  if (viewer?.kind !== "fan") return null;

  return (
    <section>
      <Typography variant="h1">Nice one, {viewer.fan.nickname}.</Typography>
      <RecentGames />
    </section>
  );
}
