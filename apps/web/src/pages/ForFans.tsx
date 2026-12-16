import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import accountShot from "../assets/fans-account.png";
import accountShotMobile from "../assets/fans-account-mobile.png";
import crowdShot from "../assets/fans-crowd.webp";
import { LimeButton } from "../components/LandingButton.styles";
import { PinEntry } from "../components/PinEntry";
import { PrincipleCard } from "../components/PrincipleCard";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { pad2 } from "../lib/format";
import {
  Checks,
  Crowd,
  CrowdHeroContent,
  DarkEyebrow,
  FanAccount,
  FansHero,
  FansLead,
  FansTitle,
  FourPrinciples,
  PhoneShot,
  SignInRow,
  Step,
  Steps,
} from "./ForFans.styles";
import {
  Block,
  Eyebrow,
  Heading,
  HeadGroup,
  Inner,
  JoinBlock,
  Mission,
  MissionHead,
  Page,
} from "./Landing.styles";

/** From this width the desktop pictures are used (MUI's `md`). */
const DESKTOP = "(min-width: 900px)";

const STEPS = [
  ["Scan or enter the PIN", "A QR code appears on the big screen. Scan it, or enter the game PIN on this site."],
  ["Answer quickly", "Short questions about the game and your club. Right answers score, faster ones score more."],
  ["Winner revealed", "The leaderboard goes live on the big screen and the winner is revealed on the spot. If your club has a prize, it’s theirs."],
];

const PERKS = [
  "Season ranking across all games at your club",
  "Your stats: games played, best score, accuracy",
  "Your results and wins, in one place",
];

const GOOD_TO_KNOW = [
  ["No app", "It runs in your phone’s browser. Scan the code and play."],
  ["Free to play", "No cost and no betting of any kind."],
  ["No sign-up", "Play as a guest. Sign in only if you want to keep your season score."],
  ["Fast wins", "Right answers score, faster ones score more. Top the table and you win."],
];

/** Public page for fans: how to play and why to sign in. */
export default function ForFans() {
  return (
    <Page>
      <FansHero>
        <SiteNav />
        <CrowdHeroContent>
          <DarkEyebrow>For fans</DarkEyebrow>
          <FansTitle>
            Every fan plays.
            <br />
            One fan wins.
          </FansTitle>
          <FansLead>
            Be part of your favourite club’s community. No app to install: scan
            the code on the big screen and play along with the whole crowd.
          </FansLead>
          <JoinBlock>
            <PinEntry />
          </JoinBlock>
        </CrowdHeroContent>
        <Inner>
          <Crowd>
            <img src={crowdShot} width={1792} height={768} alt="" />
          </Crowd>
        </Inner>
      </FansHero>

      <Block>
        <Inner>
          <MissionHead>
            <HeadGroup>
              <Eyebrow>How to play</Eyebrow>
              <Heading>Scan. Play. Top the table.</Heading>
            </HeadGroup>
            <Mission>
              One quick quiz at the game. You play on your own phone, at the same
              moment as everyone around you.
            </Mission>
          </MissionHead>
          <Steps>
            {STEPS.map(([title, text], i) => (
              <Step key={title}>
                <span aria-hidden>{pad2(i + 1)}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Step>
            ))}
          </Steps>
        </Inner>
      </Block>

      <FanAccount>
        <Inner>
          <DarkEyebrow>Your fan account</DarkEyebrow>
          <h2>
            Sign in to keep
            <br />
            your score.
          </h2>
          <p>
            You can always play as a guest. With a free fan account your points
            add up over the season, so you can follow your ranking and see how
            you did game by game.
          </p>
          <Checks>
            {PERKS.map((perk) => (
              <li key={perk}>{perk}</li>
            ))}
          </Checks>
          <SignInRow>
            <LimeButton
              component={Link}
              to="/login"
              endIcon={<span aria-hidden>→</span>}
            >
              Sign in
            </LimeButton>
            <span>No account needed to play</span>
          </SignInRow>
          <PhoneShot>
            <picture>
              <source media={DESKTOP} srcSet={accountShot} />
              <img src={accountShotMobile} width={281} height={440} alt="" loading="lazy" />
            </picture>
          </PhoneShot>
        </Inner>
      </FanAccount>

      <Block>
        <Inner>
          <HeadGroup>
            <Eyebrow>Good to know</Eyebrow>
            <Heading>Simple as that.</Heading>
          </HeadGroup>
          <FourPrinciples>
            {GOOD_TO_KNOW.map(([title, text]) => (
              <PrincipleCard key={title} Icon={Check} title={title} text={text} />
            ))}
          </FourPrinciples>
        </Inner>
      </Block>

      <SiteFooter />
    </Page>
  );
}
