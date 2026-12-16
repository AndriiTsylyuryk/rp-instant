import { alpha, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { Eyebrow, Hero, HeroContent, HomeTitle, Lead, Principles } from "./Landing.styles";

export const FansHeroContent = styled(HeroContent)(({ theme }) => ({
  paddingBottom: 56,
  [theme.breakpoints.up("md")]: { paddingBottom: 96 },
}));

export const DarkEyebrow = styled(Eyebrow)({ color: colors.lime });

/** The hero of the fans page: its glow sits behind the PIN field, and the crowd closes it. */
export const FansHero = styled(Hero)(({ theme }) => ({
  "&::before": {
    top: 408,
    left: "calc(50% - 280px)",
    width: 560,
    height: 480,
    backgroundColor: alpha(colors.teal, 0.45),
    filter: "blur(100px)",
  },
  [theme.breakpoints.up("md")]: {
    "&::before": { top: 260, left: "calc(50% - 550px)", width: 1100, height: 560 },
  },
}));

/** The crowd picture follows, so the content has no space of its own below. */
export const CrowdHeroContent = styled(HeroContent)(({ theme }) => ({
  paddingBottom: 0,
  [theme.breakpoints.up("md")]: { paddingBottom: 0 },
}));

export const FansTitle = styled(HomeTitle)(({ theme }) => ({
  lineHeight: 0.96,
  [theme.breakpoints.up("md")]: { fontSize: "clamp(3.5rem, 6.67vw, 6rem)" },
}));

export const FansLead = styled(Lead)(({ theme }) => ({
  lineHeight: 1.55,
  [theme.breakpoints.up("md")]: { maxWidth: 660 },
}));

// The crowd is one black-backed picture, laid over the hero with "screen" so only the silhouettes show.
// Both fades are masks on the picture itself: a mask on a wrapper would cut it off from the hero it blends with.
const FADE_TOP = "linear-gradient(to bottom, transparent 9.63%, #000 43.63%)";
const FADE_SIDES = "linear-gradient(to right, transparent, #000 16%, #000 84%, transparent)";

/** The crowd of the hero: cut as 350x290 on a phone (the picture 640 wide, shifted left 79 and down 32), 1200x440 on a desktop. */
export const Crowd = styled("div")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  aspectRatio: "350 / 290",
  marginTop: 40,
  "& img": {
    position: "absolute",
    left: "-22.57%",
    top: "11.03%",
    width: "182.86%",
    height: "94.48%",
    maxWidth: "none",
    mixBlendMode: "screen",
    maskImage: `${FADE_TOP}, ${FADE_SIDES}`,
    maskRepeat: "no-repeat",
    maskComposite: "intersect",
    // the masks are the size of the frame, not of the picture: 350/640 x 290/274, moved to where the frame is
    maskSize: "54.69% 105.84%",
    maskPosition: "27.24% 200%",
  },
  [theme.breakpoints.up("md")]: {
    aspectRatio: "1200 / 440",
    marginTop: 64,
    "& img": {
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "50% 60.8%", // 45px of the 74px the picture overflows are cut at the top
      maskSize: "100% 100%",
      maskPosition: "0 0",
    },
  },
}));

export const Steps = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: 16,
  listStyle: "none",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(3, 1fr)", gap: 24 },
}));

/** A step card: the number tile beside the text on a phone, above it on a desktop. */
export const Step = styled("li")(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: 16,
  padding: 20,
  borderRadius: 20,
  border: `1px solid ${alpha(colors.ink, 0.08)}`,
  backgroundColor: colors.white,
  "& > span": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.lime,
    fontFamily: fonts.mono,
    fontSize: "0.9375rem",
    fontWeight: 500,
    letterSpacing: "0.1em",
    color: colors.ink,
  },
  "& > div": { display: "flex", flexDirection: "column", gap: 6 },
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.25rem",
    fontWeight: 600,
    lineHeight: 1.15,
  },
  "& p": { fontSize: "1rem", lineHeight: 1.5, color: colors.inkSoft },
  [theme.breakpoints.up("md")]: {
    flexDirection: "column",
    gap: 20,
    padding: 28,
    "& > span": { width: 48, height: 48 },
    "& > div": { gap: 8 },
    "& h3": { fontSize: "1.5rem" },
  },
}));

/** Full-width dark band: the fan account pitch. */
export const Account = styled("section")(({ theme }) => ({
  marginTop: 72,
  padding: "72px 0",
  backgroundColor: colors.ink,
  color: colors.white,
  "& > div": { display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" },
  "& h2": {
    fontFamily: fonts.heading,
    fontSize: "2.25rem",
    fontWeight: 700,
    lineHeight: 1,
  },
  "& > div > p:not(:first-of-type)": { fontSize: "1rem", lineHeight: 1.55, color: colors.softOnDark, maxWidth: 560 },
  [theme.breakpoints.up("md")]: { marginTop: 120, "& h2": { fontSize: "3.5rem" } },
}));

/** Check-marked list, used by the account perks and the "good to know" items. */
export const Checks = styled("ul")({
  display: "flex",
  flexDirection: "column",
  gap: 14,
  listStyle: "none",
  "& li": {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    fontSize: "1rem",
    fontWeight: 500,
    lineHeight: 1.45,
  },
  "& li::before": {
    content: '"✓"',
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: colors.lime,
    fontSize: "0.8125rem",
    fontWeight: 700,
    color: colors.ink,
  },
});

export const SignInRow = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 16,
  "& span": { fontSize: "0.9375rem", color: colors.faintOnDark },
});

/** The fan account band: the pitch on the left, a phone on the right that sits on the band's bottom edge on a phone. */
export const FanAccount = styled(Account)(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  paddingBottom: 0,
  "&::before": {
    content: '""',
    position: "absolute",
    zIndex: -1,
    top: 539,
    left: "calc(50% - 260px)",
    width: 520,
    height: 460,
    borderRadius: "50%",
    backgroundColor: alpha(colors.teal, 0.5),
    filter: "blur(90px)",
  },
  "& > div": { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", justifyItems: "start" },
  "& > div > figure": { justifySelf: "stretch", marginTop: 16 },
  [theme.breakpoints.up("md")]: {
    marginTop: 140,
    paddingTop: 140,
    "&::before": { top: 120, left: "calc(50% - 20px)", width: 700, height: 500 },
    "& h2": { fontSize: "clamp(2.5rem, 4.45vw, 4rem)" },
    "& > div": { gridTemplateColumns: "minmax(0, 1fr) 321px", alignItems: "start" },
    "& > div > p:not(:first-of-type)": { maxWidth: "none", fontSize: "1.125rem" },
    "& > div > div": { paddingBottom: 140 }, // the pitch ends 140px above the band's edge, the phone does not
    "& > div > figure": { gridColumn: 2, gridRow: "1 / span 5", marginTop: 0 },
  },
}));

/** The phone of the account band, centred in its frame and already cut at the bottom (560px tall on a desktop, 440px on a phone). */
export const PhoneShot = styled("figure")({
  "& img": { display: "block", width: "100%", maxWidth: 280.8, height: "auto", margin: "0 auto" },
});

/** Four benefit cards in a row: the "good to know" facts. */
export const FourPrinciples = styled(Principles)(({ theme }) => ({
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(4, 1fr)" },
}));

export const GoodToKnow = styled("ul")(({ theme }) => ({
  display: "grid",
  listStyle: "none",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "1fr 1fr", columnGap: 32 },
  "& li": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
    padding: "28px 0",
    borderTop: `2px solid ${colors.ink}`,
  },
  "& li::before": {
    content: '"✓"',
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.lime,
    fontWeight: 700,
    color: colors.ink,
  },
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.625rem",
    fontWeight: 700,
    lineHeight: 1.1,
  },
  "& p": { fontSize: "1rem", lineHeight: 1.5, color: colors.inkSoft },
}));

/** Contact band of the clubs page. */
export const Contact = styled(Account)({
  "& > div": { gap: 20 },
  "& + footer": { marginTop: 0 }, // dark band flows straight into the dark footer
});

export const EmailCard = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 16,
  width: "100%",
  maxWidth: 560,
  padding: 28,
  borderRadius: 20,
  backgroundColor: "rgba(255, 255, 255, 0.06)",
  border: "1px solid rgba(255, 255, 255, 0.14)",
  "& > p:first-of-type": {
    fontFamily: fonts.mono,
    fontSize: "0.75rem",
    fontWeight: 500,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: colors.mint,
  },
  "& > a:first-of-type": {
    fontFamily: fonts.heading,
    fontSize: "1.375rem",
    fontWeight: 700,
    overflowWrap: "anywhere",
    color: colors.white,
  },
});
