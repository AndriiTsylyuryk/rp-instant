import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import logo from "../assets/logo.svg";
import { homePath } from "../lib/homePath";
import {
  Logo,
  Nav,
  NavActions,
  NavBar,
  NavJoin,
  NavLinks,
  PageLink,
  SignIn,
} from "../pages/Landing.styles";

/**
 * Header of the public marketing pages (landing, for fans, for clubs, about us, join, sign in).
 * `hideActions` drops "Sign in" and "Join a game", for the page where they are the page itself.
 */
export function SiteNav({ hideActions = false }: { hideActions?: boolean }) {
  const { viewer } = useAuth();
  const signedIn = viewer?.kind === "fan" || viewer?.kind === "manager";
  return (
    <NavBar>
      <Nav>
        <Logo to={homePath(viewer)} aria-label="RoundPicks">
          <img src={logo} alt="" width={119} height={28} />
        </Logo>
        <NavLinks aria-label="Pages">
          <PageLink to="/fans">For fans</PageLink>
          <PageLink to="/clubs">For clubs</PageLink>
          <PageLink to="/about">About us</PageLink>
        </NavLinks>
        <NavActions>
          {!hideActions && (
            <>
              {!signedIn && <SignIn to="/login">Sign in</SignIn>}
              <NavJoin component={Link} to="/join">
                Join a game
              </NavJoin>
            </>
          )}
        </NavActions>
      </Nav>
    </NavBar>
  );
}
