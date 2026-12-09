import { useState } from "react";
import { Divider } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Avatar, Chevron, Dropdown, Item, Name, Pill } from "./AccountMenu.styles";

/** The fan's menu in the header: games, settings, sign out. */
export function AccountMenu({ nickname }: { nickname: string }) {
  const { signOut } = useAuth();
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
          Your games
        </Item>
        <Item component={Link} to="/me/settings" selected={pathname === "/me/settings"} onClick={close}>
          Settings
        </Item>
        <Divider sx={{ mx: 1, my: 0.5 }} />
        <Item data-danger onClick={() => void signOut()}>
          Sign out
        </Item>
      </Dropdown>
    </>
  );
}
