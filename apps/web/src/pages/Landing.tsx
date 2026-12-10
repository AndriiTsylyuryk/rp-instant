import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { HeroVisual } from "../components/HeroVisual";
import { InkButton, LimeButton } from "../components/LandingButton.styles";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { PinEntry } from "../components/PinEntry";
import { MAILTO } from "../lib/contact";
import { shouldResumeGame } from "../lib/resumeGame";
import {
  Announcement,
  AudienceCard,
  Band,
  Cards,
  Eyebrow,
  Fineprint,
  Heading,
  Hero,
  HeroContent,
  Inner,
  JoinBlock,
  Lead,
  PlainLink,
  Mission,
  Page,
  PinLabel,
  Principle,
  Principles,
  Section,
  Stat,
  Stats,
  Title,
} from "./Landing.styles";


const STATS = [
  ["A few min", "A quick quiz that fits into any break"],
  ["1 QR code", "Scan from the big screen and you are in"],
  ["Any sport", "Football and any other team sport"],
  ["Free", "For fans to play, every game"],
];

const icon = (children: React.ReactNode) => (
  <span aria-hidden>
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  </span>
);

const PRINCIPLES = [
  {
    title: "Together",
    text: "Everyone plays at the same moment, side by side in the stands. Friends, families, the whole crowd.",
    icon: icon(
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>,
    ),
  },
  {
    title: "Live",
    text: "Short questions about the game you are watching, answered in the moment, with results on the big screen.",
    icon: icon(<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />),
  },
  {
    title: "Fair and free",
    text: "Free to play, no betting and no app to install. Scan the code and you are in.",
    icon: icon(
      <>
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
        <path d="M13 5v2M13 11v2M13 17v2" />
      </>,
    ),
  },
];

/**
 * Public landing page. Existing player, screen and admin routes stay unchanged;
 * the join form lives at /join.
 */
export default function Landing() {
  const { viewer } = useAuth();
  const [params] = useSearchParams();
  const code = params.get("code");

  if (code) {
    return <Navigate to={`/join?code=${encodeURIComponent(code)}`} replace />;
  }

  const inGame =
    viewer && "participant" in viewer ? viewer.participant : null;
  const resume = viewer && shouldResumeGame(viewer) && inGame;

  return (
    <Page>
      <Hero>
        <SiteNav />

        <HeroContent>
          <Announcement>
            <b>Beta</b>
            Now in beta with our first clubs
          </Announcement>
          <Title>
            The game-day quiz
            <br />
            <em>the whole crowd</em> plays.
          </Title>
          <Lead>
            RP Instant is a live quiz for sports fans. Scan the code on the big
            screen or enter the game PIN, answer quick questions on your phone
            and see who comes out on top. Made to bring people back to the
            stands, together.
          </Lead>

          <JoinBlock>
            {resume ? (
              <LimeButton
                component={Link}
                to="/play"
                endIcon={<span aria-hidden>→</span>}
              >
                {inGame.gameStatus === "ended" ? "View results" : "Continue game"}
              </LimeButton>
            ) : (
              <>
                <PinLabel>Got a game PIN?</PinLabel>
                <PinEntry />
              </>
            )}
            <PlainLink href="#for-clubs">
              Running a club? See RP Instant for clubs →
            </PlainLink>
          </JoinBlock>
          <Fineprint>
            No app to install · No betting
            <br />
            Free to play
          </Fineprint>

          <HeroVisual />
        </HeroContent>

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
          <Eyebrow>Who it is for</Eyebrow>
          <Heading>Made for fans and clubs.</Heading>
          <Cards>
            <AudienceCard id="for-fans" data-tone="dark">
              <Eyebrow>For fans</Eyebrow>
              <h3>Play along at the game.</h3>
              <p>
                Scan the code on the big screen or enter the game PIN, answer
                quick questions and climb the leaderboard. Play with friends
                and follow your season ranking.
              </p>
              <LimeButton
                component={Link}
                to="/fans"
                endIcon={<span aria-hidden>→</span>}
              >
                For fans
              </LimeButton>
            </AudienceCard>
            <AudienceCard id="for-clubs">
              <Eyebrow>For clubs</Eyebrow>
              <h3>Get to know your fans.</h3>
              <p>
                Let AI draft the questions and run a live quiz from one simple
                club backend. See who plays, recognise your regulars and give
                people one more reason to come back.
              </p>
              <InkButton
                component={Link}
                to="/clubs"
                endIcon={<span aria-hidden>→</span>}
              >
                For clubs
              </InkButton>
            </AudienceCard>
          </Cards>
        </Inner>
      </Section>

      <Section id="mission">
        <Inner>
          <Eyebrow>Our mission</Eyebrow>
          <Heading>Get people off the couch and into the stands, together.</Heading>
          <Mission>
            Live sport is better in the stands than on the sofa. We make game
            day a shared moment that gives fans one more reason to come to the
            game.
          </Mission>
          <Principles>
            {PRINCIPLES.map((item) => (
              <Principle key={item.title}>
                {item.icon}
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Principle>
            ))}
          </Principles>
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
              <PlainLink href={MAILTO}>Running a club? Get in touch →</PlainLink>
            </div>
          </Band>
        </Inner>
      </Section>

      <SiteFooter />
    </Page>
  );
}
