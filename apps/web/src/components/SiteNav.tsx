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
  PlainLink,
  SignIn,
  TextLink,
} from "../pages/Landing.styles";

/** Header of the public marketing pages (landing, for fans, for clubs). */
export function SiteNav() {
  const { viewer } = useAuth();
  const signedIn = viewer?.kind === "fan" || viewer?.kind === "manager";
  return (
    <NavBar>
      <Nav>
        <Logo to={homePath(viewer)} aria-label="RoundPicks">
          <img src={logo} alt="" width={119} height={28} />
        </Logo>
        <NavLinks aria-label="Pages">
          <TextLink to="/fans">For fans</TextLink>
          <TextLink to="/clubs">For clubs</TextLink>
          <PlainLink href="/#mission">About us</PlainLink>
        </NavLinks>
        <NavActions>
          {!signedIn && <SignIn to="/login">Sign in</SignIn>}
          <NavJoin component={Link} to="/join">
            Join a game
          </NavJoin>
        </NavActions>
      </Nav>
    </NavBar>
  );
}
