import { Check, Megaphone, Ticket, Users, Zap } from "lucide-react";
import adminShot from "../assets/clubs-admin.webp";
import { ContactEmail } from "../components/ContactEmail";
import { GameNightVisual } from "../components/GameNightVisual";
import { LimeButton } from "../components/LandingButton.styles";
import { PrincipleCard } from "../components/PrincipleCard";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { MAILTO } from "../lib/contact";
import { pad2 } from "../lib/format";
import {
  Backend,
  ClosedBlock,
  ClubSignIn,
  ClubSignInLink,
  ClubsHeroContent,
  ClubsTitle,
  ContactBand,
  EmailCard,
  FourSteps,
  WhyBlock,
  WhyHeading,
} from "./ForClubs.styles";
import { Checks, DarkEyebrow, FourPrinciples, Step } from "./ForFans.styles";
import {
  BetaLink,
  Block,
  Eyebrow,
  HeadGroup,
  Heading,
  Hero,
  Inner,
  Mission,
  MissionHead,
  Page,
  Principles,
  Stat,
  Stats,
  WideLead,
} from "./Landing.styles";

const STATS = [
  ["A few min", "As short or as long as you like. You set the questions."],
  ["1 QR code", "All a fan needs to join. No app, no download."],
  ["Any sport", "Football, basketball, hockey. If there is a crowd, it works."],
  ["5 min", "To set up a game. AI drafts the questions."],
];

const WHY = [
  {
    Icon: Users,
    title: "Know your fans",
    text: "See how many people play, recognise your regulars and learn what your crowd enjoys. No forms, no surveys.",
  },
  {
    Icon: Megaphone,
    title: "Win sponsors",
    text: "Give sponsors a game-day moment with their name on the big screen and every phone, and real numbers to show for it.",
  },
  {
    Icon: Ticket,
    title: "Bring people back",
    text: "Season rankings and a prize give fans one more reason to come to the next home game.",
  },
  {
    Icon: Zap,
    title: "AI drafts your quiz",
    text: "Pick a topic and get a full set of questions about your club in seconds. Check them, edit what you like and press start on game night.",
  },
];

const STEPS = [
  ["Build the quiz", "Pick a topic and AI drafts the questions. Edit them, add your own or pick from the bank. Ready in a few minutes."],
  ["Fans scan the QR", "The code is up on the big screen. The game opens in the phone browser. No app, no account needed to play."],
  ["Everyone plays", "Quick questions against the clock. Answer counts and the live leaderboard move on the big screen and on every phone."],
  ["Winner takes your prize", "The top fan is crowned on the big screen before the second half. Everyone else sees their place and can save their score for the season."],
];

const BACKEND = [
  "Quiz builder: AI drafts questions from a topic you pick, or write your own and pick from the bank",
  "Test the game on your own phone before game night",
  "Press start, then hands off",
  "Analytics: players, sign-ups and results for every game, with more insight on the way",
];

const FACTS = [
  ["No app for fans", "Fans scan the QR code on the big screen and play in their browser. No account needed."],
  ["Live at real games", "Already running with our first clubs. We improve it after every game night."],
  ["Not gambling", "No betting and no real money, ever. Fans play for fun and the prize."],
  ["GDPR by design", "Fans give consent before sharing any data, and your club controls its own fan list."],
  ["Pricing to fit", "Pricing is not final yet. Get in touch and we will find a setup that works for your club."],
  ["Something else?", "Write to us and a real person from the team will answer."],
];

/** Public page for clubs: what RoundPicks gives a club and how to get in touch. */
export default function ForClubs() {
  return (
    <Page>
      <Hero>
        <SiteNav />
        <ClubsHeroContent>
          <BetaLink href="#contact">
            <b>Beta</b>
            Live with our first clubs. We are moving fast <span aria-hidden>→</span>
          </BetaLink>
          <ClubsTitle>
            The game-day quiz that helps you <em>know your fans.</em>
          </ClubsTitle>
          <WideLead>
            A quick quiz fans play on their phones at the game. For your club,
            it is an easy way to get to know your fans, give sponsors
            visibility and numbers, and give people one more reason to come to
            the game.
          </WideLead>
          <LimeButton href={MAILTO} endIcon={<span aria-hidden>→</span>}>
            Get in touch
          </LimeButton>
          <GameNightVisual />
        </ClubsHeroContent>
        <Inner>
          <Stats>
            {STATS.map(([value, label]) => (
              <Stat key={value}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </Stat>
            ))}
          </Stats>
        </Inner>
      </Hero>

      <WhyBlock>
        <Inner>
          <MissionHead>
            <HeadGroup>
              <Eyebrow>01 / Why RoundPicks</Eyebrow>
              <WhyHeading>
                A fun game for fans.
                <br />
                A useful tool for your club.
              </WhyHeading>
            </HeadGroup>
            <Mission>
              Fans get a few fun minutes and a shot at the prize. Your club gets
              four things that are usually hard to come by.
            </Mission>
          </MissionHead>
          <FourPrinciples>
            {WHY.map((benefit) => (
              <PrincipleCard key={benefit.title} {...benefit} />
            ))}
          </FourPrinciples>
        </Inner>
      </WhyBlock>

      <Block>
        <Inner>
          <MissionHead>
            <HeadGroup>
              <Eyebrow>02 / How it works</Eyebrow>
              <Heading>Quick questions. Live leaderboard. One winner.</Heading>
            </HeadGroup>
            <Mission>
              Setting up takes a few minutes in the club backend. On game night
              it runs itself: you press start when you are ready, and the big
              screen and every phone follow along.
            </Mission>
          </MissionHead>
          <FourSteps>
            {STEPS.map(([title, text], i) => (
              <Step key={title}>
                <span aria-hidden>{pad2(i + 1)}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Step>
            ))}
          </FourSteps>
          <Backend>
            <div>
              <DarkEyebrow>The club backend</DarkEyebrow>
              <h3>Your quiz, drafted by AI in minutes.</h3>
              <p>
                Built for a club marketing person, not an IT team. If you can
                make a slideshow, you can run a game-day quiz.
              </p>
              <Checks>
                {BACKEND.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </Checks>
            </div>
            <figure>
              <img src={adminShot} width={648} height={454} alt="The question editor of the club backend" loading="lazy" />
            </figure>
          </Backend>
        </Inner>
      </Block>

      <ClosedBlock>
        <Inner>
          <HeadGroup>
            <Eyebrow>03 / Good to know</Eyebrow>
            <Heading>The short answers.</Heading>
          </HeadGroup>
          <Principles>
            {FACTS.map(([title, text]) => (
              <PrincipleCard key={title} Icon={Check} title={title} text={text} />
            ))}
          </Principles>
        </Inner>
      </ClosedBlock>

      <ContactBand id="contact">
        <Inner>
          <div>
            <DarkEyebrow>04 / Contact</DarkEyebrow>
            <h2>
              Interested?
              <br />
              Let’s talk.
            </h2>
            <p>
              We’re in beta and testing with a small group of clubs. If you
              would like to try RoundPicks at yours, drop us a line.
            </p>
            <ClubSignIn>
              <span>Already using RoundPicks?</span>
              <ClubSignInLink to="/admin/login">Sign in to the club backend →</ClubSignInLink>
            </ClubSignIn>
          </div>
          <EmailCard>
            <p>Write to us</p>
            <ContactEmail />
            <p>
              Tell us a bit about your club: which sport, where you play and
              roughly how many fans come to a game. A real person from the team
              will answer.
            </p>
            <LimeButton href={MAILTO} endIcon={<span aria-hidden>→</span>}>
              Email us
            </LimeButton>
          </EmailCard>
        </Inner>
      </ContactBand>

      <SiteFooter />
    </Page>
  );
}
