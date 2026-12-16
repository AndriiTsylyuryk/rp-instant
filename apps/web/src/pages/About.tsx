import linkedinIcon from "../assets/icons/linkedin.svg";
import { ContactEmail } from "../components/ContactEmail";
import { LimeButton } from "../components/LandingButton.styles";
import { SiteFooter } from "../components/SiteFooter";
import { SiteNav } from "../components/SiteNav";
import { MAILTO } from "../lib/contact";
import {
  AboutHero,
  AboutHeroContent,
  AboutTitle,
  Initial,
  LinkedInLink,
  People,
  Statement,
  TalkBand,
  TeamCard,
  WorkedAt,
} from "./About.styles";
import { DarkEyebrow } from "./ForFans.styles";
import {
  Block,
  Cards,
  Eyebrow,
  HeadGroup,
  Heading,
  Inner,
  Mission,
  MissionHead,
  Page,
  WideLead,
} from "./Landing.styles";

const TEAM = [
  { name: "Kristiina", role: "Product", linkedin: "https://www.linkedin.com/in/kristiinavaab/" },
  { name: "Andrii", role: "Engineering", linkedin: "https://www.linkedin.com/in/andrii-tsylyuryk/" },
  { name: "Peep", role: "Engineering & design", linkedin: "https://www.linkedin.com/in/peepkaiss/" },
];

const WORKED_AT = ["Skype", "Microsoft", "Pipedrive", "e-Residency", "Velvet", "Montonio"];

/** Public page about the people behind RoundPicks. */
export default function About() {
  return (
    <Page>
      <AboutHero>
        <SiteNav />
        <AboutHeroContent>
          <DarkEyebrow>About us</DarkEyebrow>
          <AboutTitle>
            Made by sports fans, <em>for the stands.</em>
          </AboutTitle>
          <WideLead>
            RoundPicks is a game-day quiz for sports fans and clubs. We are a
            small team from Estonia, and we believe live sport is at its best in
            the stands, with the people around you.
          </WideLead>
        </AboutHeroContent>
      </AboutHero>

      <Block>
        <Inner>
          <Cards>
            <Statement>
              <Eyebrow>Our mission</Eyebrow>
              <h2>Get people off the couch and into the stands, together.</h2>
              <p>
                We give fans one more reason to come to the game, and give clubs
                a simple way to make game day a moment worth being there for.
              </p>
            </Statement>
            <Statement data-tone="dark">
              <Eyebrow>Our vision</Eyebrow>
              <h2>A shared game-day moment in every stadium.</h2>
              <p>
                Wherever people watch live sport together, the break in the game
                becomes something the whole crowd plays, talks about and
                remembers.
              </p>
            </Statement>
          </Cards>
        </Inner>
      </Block>

      <Block>
        <Inner>
          <MissionHead>
            <HeadGroup>
              <Eyebrow>The team</Eyebrow>
              <Heading>
                A small team
                <br />
                that moves fast.
              </Heading>
            </HeadGroup>
            <Mission>
              Three people with product, engineering and design backgrounds,
              based in Estonia. Clubs work with us directly, and we ship
              improvements every week.
            </Mission>
          </MissionHead>
          <TeamCard>
            <People>
              {TEAM.map(({ name, role, linkedin }) => (
                <li key={name}>
                  <Initial aria-hidden>{name[0]}</Initial>
                  <div>
                    <p>
                      {name}
                      <LinkedInLink
                        href={linkedin}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${name} on LinkedIn`}
                      >
                        <img src={linkedinIcon} alt="" width={13} height={13} />
                      </LinkedInLink>
                    </p>
                    <span>{role}</span>
                  </div>
                </li>
              ))}
            </People>
            <hr />
            <WorkedAt>
              <p>Our team has worked at</p>
              <ul>
                {WORKED_AT.map((company) => (
                  <li key={company}>{company}</li>
                ))}
              </ul>
            </WorkedAt>
          </TeamCard>
        </Inner>
      </Block>

      <Block>
        <Inner>
          <TalkBand>
            <div>
              <h2>Want to talk?</h2>
              <p>
                Whether you run a club, sponsor sport or just have an idea, write
                to us. A real person from the team will answer.
              </p>
            </div>
            <div>
              <p>Write to us</p>
              <ContactEmail />
              <LimeButton href={MAILTO} endIcon={<span aria-hidden>→</span>}>
                Email us
              </LimeButton>
            </div>
          </TalkBand>
        </Inner>
      </Block>

      <SiteFooter />
    </Page>
  );
}
