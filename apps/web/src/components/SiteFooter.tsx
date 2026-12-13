import { MAILTO, SITE_DOMAIN } from "../lib/contact";
import logo from "../assets/logo.svg";
import {
  Footer,
  FooterBottom,
  FooterColumns,
  FooterTop,
  Inner,
  Logo,
  PlainLink,
  TextLink,
  Wordmark,
} from "../pages/Landing.styles";

/** Footer of the public marketing pages. Anchors are absolute so they work from any page. */
export function SiteFooter() {
  return (
    <Footer>
      <Inner>
        <FooterTop>
          <div>
            <Logo to="/" aria-label="RP Instant">
              <img src={logo} alt="" width={119} height={28} />
            </Logo>
            <p>The game-day quiz for sports fans and clubs.</p>
          </div>
          <FooterColumns>
            <nav aria-label="RP Instant">
              <h3>RP Instant</h3>
              <TextLink to="/fans">For fans</TextLink>
              <TextLink to="/clubs">For clubs</TextLink>
              <PlainLink href="/#mission">About us</PlainLink>
              <TextLink to="/join">Join a game</TextLink>
            </nav>
            <nav aria-label="For clubs">
              <h3>For clubs</h3>
              <TextLink to="/admin/login">Club sign in</TextLink>
              <PlainLink href={MAILTO}>Get in touch</PlainLink>
            </nav>
          </FooterColumns>
        </FooterTop>
        <FooterBottom>
          <span>© 2026 RoundPicks. Made in Estonia, available globally.</span>
          <small>{SITE_DOMAIN}</small>
        </FooterBottom>
        <Wordmark aria-hidden>RP Instant</Wordmark>
      </Inner>
    </Footer>
  );
}
