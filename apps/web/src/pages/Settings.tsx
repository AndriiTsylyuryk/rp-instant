import { Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { DeleteAccount } from "../components/DeleteAccount";
import { NicknameForm } from "../components/NicknameForm";
import { Back, Root } from "./Settings.styles";

/** The account menu's "Settings". */
export default function Settings() {
  const { viewer, refresh } = useAuth();
  if (viewer?.kind !== "fan") return null;

  return (
    <Root>
      <Back component={Link} to="/me/games" underline="hover">
        ← Your games
      </Back>
      <Typography variant="h1">Settings.</Typography>
      <NicknameForm
        current={viewer.fan.nickname}
        email={viewer.fan.email}
        onSaved={refresh}
      />
      <DeleteAccount />
    </Root>
  );
}
