import { Link, Outlet, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";
import { useAuth } from "../auth/useAuth";
import {
  Header,
  HeaderRow,
  Main,
  NavItem,
} from "./PlayerLayout.styles";

const NAV = {
  anonymous: { to: "/login", label: "Log in" },
  fan: { to: "/me", label: "Account" },
  manager: { to: "/admin", label: "Admin" },
};

export function PlayerLayout() {
  const { viewer } = useAuth();
  const { pathname } = useLocation();
  // The join, log in and game screens have only the logo in their header.
  const nav =
    !pathname.startsWith("/join") && !["/login", "/play"].includes(pathname) && viewer && viewer.kind !== "guest"
      ? NAV[viewer.kind]
      : null;

  return (
    <>
      <Header>
        <HeaderRow>
          <Link to="/">
            <img src={logo} alt="RP Instant" width={118} height={28} />
          </Link>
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
