import { useState } from "react";
import { Divider } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { LANGS, setLang, useLang, useT } from "../i18n";
import { Avatar, Chevron, Dropdown, Item, Name, Pill } from "./AccountMenu.styles";
import { LanguageToggle } from "./LanguageToggle";

/** The fan's menu in the header: games, settings, language, sign out. */
export function AccountMenu({ nickname }: { nickname: string }) {
  const { signOut } = useAuth();
  const t = useT();
  const lang = useLang();
  const shown = LANGS.find((l) => l.lang === lang)!;
  const other = LANGS.find((l) => l.lang !== lang)!;
  const { pathname } = useLocation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);

  return (
    <>
      <Pill
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <Avatar aria-hidden>{nickname.slice(0, 2).toUpperCase()}</Avatar>
        <Name>{nickname}</Name>
        <Chevron aria-hidden />
      </Pill>
      <Dropdown
        anchorEl={anchor}
        open={!!anchor}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Item component={Link} to="/me/games" selected={pathname === "/me/games"} onClick={close}>
          {t.menu.yourGames}
        </Item>
        <Item component={Link} to="/me/settings" selected={pathname === "/me/settings"} onClick={close}>
          {t.menu.settings}
        </Item>
        {/* One item that switches to the other language: buttons inside a menu would be out of the keyboard's reach. */}
        <Item
          aria-label={`${t.language}: ${shown.name}`}
          onClick={() => setLang(other.lang)}
          sx={{ justifyContent: "space-between" }}
        >
          {t.language}
          <LanguageToggle tone="light" decorative />
        </Item>
        <Divider sx={{ mx: 1, my: 0.5 }} />
        <Item data-danger onClick={() => void signOut()}>
          {t.menu.signOut}
        </Item>
      </Dropdown>
    </>
  );
}
