import { Link, Outlet, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";
import { AccountMenu } from "../components/AccountMenu";
import { LanguageToggle } from "../components/LanguageToggle";
import { useAuth } from "../auth/useAuth";
import { useT } from "../i18n";
import { homePath } from "../lib/homePath";
import {
  Header,
  HeaderRow,
  Main,
  NavItem,
} from "./PlayerLayout.styles";

export function PlayerLayout() {
  const { viewer } = useAuth();
  const { pathname } = useLocation();
  const t = useT();
  const joining = pathname.startsWith("/join");
  // The join and game screens have only the logo in their header; joining, also EN | ET.
  const showNav = !joining && pathname !== "/play" && viewer && viewer.kind !== "guest";
  const NAV = {
    anonymous: { to: "/login", label: t.logIn },
    manager: { to: "/admin", label: t.nav.admin },
  };
  const nav = showNav && viewer.kind !== "fan" ? NAV[viewer.kind] : null;

  return (
    <>
      <Header>
        <HeaderRow>
          <Link to={homePath(viewer)}>
            <img src={logo} alt="RP Instant" width={119} height={28} />
          </Link>
          {joining && <LanguageToggle />}
          {showNav && viewer.kind === "fan" && (
            <AccountMenu nickname={viewer.fan.nickname} />
          )}
          {nav && (
            <nav>
              <NavItem component={Link} to={nav.to} underline="hover">
                {nav.label}
              </NavItem>
            </nav>
          )}
        </HeaderRow>
      </Header>
      <Main component="main">
        <Outlet />
      </Main>
    </>
  );
}
