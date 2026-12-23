import { Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { DeleteAccount } from "../components/DeleteAccount";
import { NicknameForm } from "../components/NicknameForm";
import { useT } from "../i18n";
import { Back, Root } from "./Settings.styles";

/** The account menu's "Settings". */
export default function Settings() {
  const { viewer, refresh } = useAuth();
  const t = useT();
  if (viewer?.kind !== "fan") return null;

  return (
    <Root>
      <Back component={Link} to="/me/games" underline="hover">
        {t.settings.back}
      </Back>
      <Typography variant="h1">{t.settings.title}</Typography>
      <NicknameForm
        current={viewer.fan.nickname}
        email={viewer.fan.email}
        onSaved={refresh}
      />
      <DeleteAccount />
    </Root>
  );
}
