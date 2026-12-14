import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Ticket, Users, Zap } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import clubsShot from "../assets/landing-clubs.png";
import fansShot from "../assets/landing-fans.png";
import { InkButton, LimeButton } from "../components/LandingButton.styles";
import { PinEntry } from "../components/PinEntry";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { shouldResumeGame } from "../lib/resumeGame";
import {
  AudienceCard,
  BetaLink,
  Block,
  Cards,
  Eyebrow,
  Heading,
  HeadGroup,
  Hero,
  HeroContent,
  HomeTitle,
  Inner,
  JoinBlock,
  Lead,
  Mission,
  MissionHead,
  Page,
  Principle,
  Principles,
  Stat,
  Stats,
  Visual,
} from "./Landing.styles";

const STATS = [
  ["A few min", "A quick quiz that fits into any break"],
  ["1 QR code", "Scan from the big screen and you are in"],
  ["Any sport", "Football and any other team sport"],
  ["Free", "For fans to play, every game"],
];

const PRINCIPLES = [
  {
    title: "Together",
    text: "Everyone plays at the same moment, side by side in the stands. Friends, families, the whole crowd.",
    Icon: Users,
  },
  {
    title: "Live",
    text: "Short questions about the game you are watching, answered in the moment, with results on the big screen.",
    Icon: Zap,
  },
  {
    title: "Fair and free",
    text: "Free to play, no betting and no app to install. Scan the code and you are in.",
    Icon: Ticket,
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
          <BetaLink href="#for-clubs">
            <b>Beta</b>
            <span>
              Now in beta with our first clubs<span aria-hidden>&nbsp; →</span>
            </span>
          </BetaLink>
          <HomeTitle>
            The game-day quiz
            <br />
            <em>the whole crowd</em> plays.
          </HomeTitle>
          <Lead>A live quiz for sports fans and the clubs they support.</Lead>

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
              <PinEntry />
            )}
          </JoinBlock>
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

      <Block>
        <Inner>
          <HeadGroup>
            <Eyebrow>Who it is for</Eyebrow>
            <Heading>Made for fans and clubs.</Heading>
          </HeadGroup>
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
              <Visual data-shot="phone">
                <img src={fansShot} width={492} height={380} alt="" loading="lazy" />
              </Visual>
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
              <Visual>
                <img src={clubsShot} width={492} height={380} alt="" loading="lazy" />
              </Visual>
            </AudienceCard>
          </Cards>
        </Inner>
      </Block>

      <Block id="mission">
        <Inner>
          <MissionHead>
            <HeadGroup>
              <Eyebrow>Our mission</Eyebrow>
              {/* "and into" stays together, so a desktop breaks after "couch" as the design does */}
              <Heading>Get people off the couch and&nbsp;into the stands, together.</Heading>
            </HeadGroup>
            <Mission>
              Live sport is better in the stands than on the sofa. We make game
              day a shared moment that gives fans one more reason to come to the
              game.
            </Mission>
          </MissionHead>
          <Principles>
            {PRINCIPLES.map(({ title, text, Icon }) => (
              <Principle key={title}>
                <span>
                  <Icon size={24} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Principle>
            ))}
          </Principles>
        </Inner>
      </Block>

      <SiteFooter />
    </Page>
  );
}
