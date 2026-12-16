import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { getClub } from "../api/admin";
import logo from "../assets/logo.svg";
import { Dropdown, Item } from "../components/AccountMenu.styles";
import { useAuth } from "../auth/useAuth";
import { initialsOf } from "../lib/format";
import { AvatarButton, Club, Header, HeaderRow, Main, NavTab, NavTabs } from "./AdminLayout.styles";

/** Handed to the pages through the outlet: Settings tells the header the club got a new name. */
export type SetClubName = (name: string) => void;

/** Tabs of the manager cabinet. */
const TABS = [
  { to: "/admin/games", label: "Games" },
  { to: "/admin/bank", label: "Question bank" },
  { to: "/admin/fans", label: "Fans" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/settings", label: "Settings" },
];

export default function AdminLayout() {
  const { viewer, signOut } = useAuth();
  const { pathname } = useLocation();
  const [club, setClub] = useState("");
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const name = viewer?.kind === "manager" ? viewer.manager.name : "";
  // An account with no name yet shows the club's first letters, so the circle is never empty.
  const initials = initialsOf(name || club);
  // false: no tab is on (e.g. /admin itself).
  const current = TABS.find((tab) => pathname.startsWith(tab.to))?.to ?? false;

  useEffect(() => {
    // The club name is decoration: the header works without it.
    getClub().then((c) => setClub(c.name), () => {});
  }, []);

  return (
    <>
      <Header>
        <HeaderRow>
          <Club>
            <Link to="/admin">
              <img src={logo} alt="RoundPicks" width={119} height={28} />
            </Link>
            {club && (
              <>
                <i aria-hidden />
                <span>{club}</span>
              </>
            )}
          </Club>
          <NavTabs
            value={current}
            variant="scrollable"
            scrollButtons={false}
            aria-label="Admin sections"
            slotProps={{ indicator: { style: { display: "none" } } }}
          >
            {TABS.map((tab) => (
              <NavTab key={tab.to} component={Link} to={tab.to} value={tab.to} label={tab.label} />
            ))}
          </NavTabs>
          <AvatarButton aria-label="Account menu" aria-haspopup="menu" onClick={(e) => setAnchor(e.currentTarget)}>
            {initials}
          </AvatarButton>
          <Dropdown
            anchorEl={anchor}
            open={!!anchor}
            onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Item data-danger onClick={() => void signOut()}>
              Log out
            </Item>
          </Dropdown>
        </HeaderRow>
      </Header>
      <Main component="main">
        <Outlet context={setClub satisfies SetClubName} />
      </Main>
    </>
  );
}
