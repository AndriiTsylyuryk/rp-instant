import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import logo from "../assets/logo.svg";
import { useT } from "../i18n";
import { homePath } from "../lib/homePath";
import { LanguageToggle } from "./LanguageToggle";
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
 * `languageToggle` adds EN | ET, on the fan's join and sign-in screens.
 */
export function SiteNav({
  hideActions = false,
  languageToggle = false,
}: {
  hideActions?: boolean;
  languageToggle?: boolean;
}) {
  const { viewer } = useAuth();
  const t = useT();
  const signedIn = viewer?.kind === "fan" || viewer?.kind === "manager";
  return (
    <NavBar>
      <Nav>
        <Logo to={homePath(viewer)} aria-label="RoundPicks">
          <img src={logo} alt="" width={119} height={28} />
        </Logo>
        <NavLinks aria-label={t.nav.pages}>
          <PageLink to="/fans">{t.nav.forFans}</PageLink>
          <PageLink to="/clubs">{t.forClubs}</PageLink>
          <PageLink to="/about">{t.nav.about}</PageLink>
        </NavLinks>
        <NavActions>
          {languageToggle && <LanguageToggle />}
          {!hideActions && (
            <>
              {!signedIn && <SignIn to="/login">{t.nav.signIn}</SignIn>}
              <NavJoin component={Link} to="/join">
                {t.nav.joinGame}
              </NavJoin>
            </>
          )}
        </NavActions>
      </Nav>
    </NavBar>
  );
}
