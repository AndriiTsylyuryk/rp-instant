import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import logo from "../assets/logo.svg";
import { homePath } from "../lib/homePath";
import { LimeButton } from "./LandingButton.styles";
import { Logo, Nav } from "../pages/Landing.styles";

/** Header of the public marketing pages (landing, for fans). */
export function SiteNav() {
  const { viewer } = useAuth();
  return (
    <Nav>
      <Logo to={homePath(viewer)} aria-label="RP Instant">
        <img src={logo} alt="" width={119} height={28} />
      </Logo>
      <LimeButton
        component={Link}
        to="/join"
        sx={{ minHeight: 40, padding: "10px 16px" }}
      >
        Join a game
      </LimeButton>
    </Nav>
  );
}
