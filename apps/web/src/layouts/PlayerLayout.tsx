import { Link, Outlet, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";
import { AccountMenu } from "../components/AccountMenu";
import { useAuth } from "../auth/useAuth";
import { homePath } from "../lib/homePath";
import {
  Header,
  HeaderRow,
  Main,
  NavItem,
} from "./PlayerLayout.styles";

const NAV = {
  anonymous: { to: "/login", label: "Log in" },
  manager: { to: "/admin", label: "Admin" },
};

export function PlayerLayout() {
  const { viewer } = useAuth();
  const { pathname } = useLocation();
  // The join, log in and game screens have only the logo in their header.
  const showNav =
    !pathname.startsWith("/join") &&
    !["/login", "/play"].includes(pathname) &&
    viewer &&
    viewer.kind !== "guest";
  const nav = showNav && viewer.kind !== "fan" ? NAV[viewer.kind] : null;

  return (
    <>
      <Header>
        <HeaderRow>
          <Link to={homePath(viewer)}>
            <img src={logo} alt="RP Instant" width={119} height={28} />
          </Link>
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
