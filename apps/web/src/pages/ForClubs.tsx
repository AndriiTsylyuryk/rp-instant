import { LimeButton, OutlineButton } from "../components/LandingButton.styles";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { CONTACT_EMAIL, MAILTO } from "../lib/contact";
import { pad2 } from "../lib/format";
import {
  Checks,
  Contact,
  DarkEyebrow,
  EmailCard,
  FansHeroContent,
  GoodToKnow,
  Step,
  Steps,
} from "./ForFans.styles";
import {
  Announcement,
  Eyebrow,
  Fineprint,
  Heading,
  Hero,
  Inner,
  Lead,
  Mission,
  Page,
  Section,
  Stat,
  Stats,
  TextLink,
  Title,
} from "./Landing.styles";

const STATS = [
  ["A few min", "As short or as long as you like. You set the questions."],
  ["1 QR code", "All a fan needs to join. No app, no download."],
  ["Any sport", "Football, basketball, hockey. If there is a crowd, it works."],
  ["5 min", "To set up a game. AI drafts the questions."],
];

const WHY = [
  ["Know your fans", "See how many people play, recognise your regulars and learn what your crowd enjoys. No forms, no surveys."],
  ["Win sponsors", "Give sponsors a game-day moment with their name on the big screen and every phone, and real numbers to show for it."],
  ["Bring people back", "Season rankings and a prize give fans one more reason to come to the next home game."],
  ["AI drafts your quiz", "Pick a topic and get a full set of questions about your club in seconds. Check them, edit what you like and press start on game night."],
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

/** Public page for clubs: what RP Instant gives a club and how to get in touch. */
export default function ForClubs() {
  return (
    <Page>
      <Hero>
        <SiteNav />
        <FansHeroContent>
          <Announcement>
            <b>Beta</b>
            Live with our first clubs. We are moving fast
          </Announcement>
          <Title>
            The game-day quiz that helps you <em>know your fans.</em>
          </Title>
          <Lead>
            A quick quiz fans play on their phones at the game. For your club,
            it is an easy way to get to know your fans, give sponsors
            visibility and numbers, and give people one more reason to come to
            the game.
          </Lead>
          <LimeButton
            href={MAILTO}
            endIcon={<span aria-hidden>→</span>}
          >
            Get in touch
          </LimeButton>
          <OutlineButton href="#how-it-works">See how it works</OutlineButton>
          <Fineprint>
            Fun for fans · No app to install
            <br />
            No betting · GDPR by design
          </Fineprint>
        </FansHeroContent>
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

      <Section>
        <Inner>
          <Eyebrow>01 / Why RP Instant</Eyebrow>
          <Heading>A fun game for fans. A useful tool for your club.</Heading>
          <Mission>
            Fans get a few fun minutes and a shot at the prize. Your club gets
            four things that are usually hard to come by.
          </Mission>
          <Steps as="ul">
            {WHY.map(([title, text]) => (
              <Step key={title}>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Step>
            ))}
          </Steps>
        </Inner>
      </Section>

      <Section id="how-it-works">
        <Inner>
          <Eyebrow>02 / How it works</Eyebrow>
          <Heading>Quick questions. Live leaderboard. One winner.</Heading>
          <Mission>
            Setting up takes a few minutes in the club backend. On game night it
            runs itself: you press start when you are ready, and the big screen
            and every phone follow along.
          </Mission>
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
      </Section>

      <Contact>
        <Inner>
          <DarkEyebrow>The club backend</DarkEyebrow>
          <h2>Your quiz, drafted by AI in minutes.</h2>
          <p>
            Built for a club marketing person, not an IT team. If you can make a
            slideshow, you can run a game-day quiz.
          </p>
          <Checks>
            {BACKEND.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </Checks>
        </Inner>
      </Contact>

      <Section>
        <Inner>
          <Eyebrow>03 / Good to know</Eyebrow>
          <Heading>The short answers.</Heading>
          <GoodToKnow>
            {FACTS.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </GoodToKnow>
        </Inner>
      </Section>

      <Contact id="contact">
        <Inner>
          <DarkEyebrow>04 / Contact</DarkEyebrow>
          <h2>Interested? Let’s talk.</h2>
          <p>
            We’re in beta and testing with a small group of clubs. If you would
            like to try RP Instant at yours, drop us a line.
          </p>
          <p>
            Already using RP Instant?{" "}
            <TextLink to="/admin/login">
              Sign in to the club backend →
            </TextLink>
          </p>
          <EmailCard>
            <p>Write to us</p>
            <a href={MAILTO}>{CONTACT_EMAIL}</a>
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
      </Contact>

      <SiteFooter />
    </Page>
  );
}
