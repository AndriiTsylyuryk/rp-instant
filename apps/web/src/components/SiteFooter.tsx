import { MAILTO } from "../lib/contact";
import logo from "../assets/logo.svg";
import { useT } from "../i18n";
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
  const t = useT();
  return (
    <Footer>
      <Inner>
        <FooterTop>
          <div>
            <Logo to="/" aria-label="RoundPicks">
              <img src={logo} alt="" width={119} height={28} />
            </Logo>
            <p>{t.footer.tagline}</p>
          </div>
          <FooterColumns>
            <nav aria-label="RoundPicks">
              <h3>RoundPicks</h3>
              <TextLink to="/fans">{t.nav.forFans}</TextLink>
              <TextLink to="/clubs">{t.forClubs}</TextLink>
              <TextLink to="/about">{t.nav.about}</TextLink>
              <TextLink to="/join">{t.nav.joinGame}</TextLink>
            </nav>
            <nav aria-label={t.forClubs}>
              <h3>{t.forClubs}</h3>
              <TextLink to="/admin/login">{t.footer.clubSignIn}</TextLink>
              <PlainLink href={MAILTO}>{t.getInTouch}</PlainLink>
            </nav>
          </FooterColumns>
        </FooterTop>
        <FooterBottom>{t.footer.rights}</FooterBottom>
        <Wordmark aria-hidden>RoundPicks</Wordmark>
      </Inner>
    </Footer>
  );
}
