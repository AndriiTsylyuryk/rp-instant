import { Link } from "react-router-dom";
import { LimeButton } from "../components/LandingButton.styles";
import { PinEntry } from "../components/PinEntry";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { pad2 } from "../lib/format";
import {
  Account,
  Checks,
  DarkEyebrow,
  FansHeroContent,
  GoodToKnow,
  SignInRow,
  Step,
  Steps,
} from "./ForFans.styles";
import {
  Band,
  Eyebrow,
  Fineprint,
  Heading,
  Hero,
  Inner,
  JoinBlock,
  Lead,
  Mission,
  Page,
  PinLabel,
  TextLink,
  Section,
  Title,
} from "./Landing.styles";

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
      <Hero>
        <SiteNav />
        <FansHeroContent>
          <DarkEyebrow>For fans</DarkEyebrow>
          <Title>
            Every fan plays.
            <br />
            One fan wins.
          </Title>
          <Lead>
            No app to install. Scan the code on the big screen, play along with
            the whole crowd and see your name on the leaderboard.
          </Lead>
          <JoinBlock>
            <PinLabel>Got a game PIN?</PinLabel>
            <PinEntry />
          </JoinBlock>
          <Fineprint>
            Free to play · No betting
            <br />
            Play as a guest or sign in
          </Fineprint>
        </FansHeroContent>
      </Hero>

      <Section>
        <Inner>
          <Eyebrow>How to play</Eyebrow>
          <Heading>Scan. Play. Top the table.</Heading>
          <Mission>
            One quick quiz at the game. You play on your own phone, at the same
            moment as everyone around you.
          </Mission>
          <Steps>
            {STEPS.map(([title, text], i) => (
              <Step key={title}>
                <span aria-hidden>{pad2(i + 1)}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Step>
            ))}
          </Steps>
        </Inner>
      </Section>

      <Account>
        <Inner>
          <DarkEyebrow>Your fan account</DarkEyebrow>
          <h2>Sign in to keep your score.</h2>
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
        </Inner>
      </Account>

      <Section>
        <Inner>
          <Eyebrow>Good to know</Eyebrow>
          <Heading>Simple as that.</Heading>
          <GoodToKnow>
            {GOOD_TO_KNOW.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </GoodToKnow>
        </Inner>
      </Section>

      <Section>
        <Inner>
          <Band>
            <div>
              <h2>See you at the game.</h2>
              <p>Got a PIN from the big screen? Enter it here and you are in.</p>
            </div>
            <div>
              <PinEntry />
              <TextLink to="/clubs">
                Want RP Instant at your club? Tell them about us →
              </TextLink>
            </div>
          </Band>
        </Inner>
      </Section>

      <SiteFooter />
    </Page>
  );
}
