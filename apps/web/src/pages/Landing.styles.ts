import { Link as RouterLink } from "react-router-dom";
import { styled } from "@mui/material/styles";
import { LimeButton } from "../components/LandingButton.styles";
import { colors, fonts } from "../theme/theme";

const mono = {
  fontFamily: fonts.mono,
  fontSize: "0.75rem",
  fontWeight: 500,
  lineHeight: "16px",
  textTransform: "uppercase" as const,
};

/** Page width: 20px of padding on a phone; on a desktop 40px, and the content is at most 1200px wide. */
export const Inner = styled("div")(({ theme }) => ({
  width: "100%",
  maxWidth: 1280,
  margin: "0 auto",
  padding: "0 20px",
  [theme.breakpoints.up("md")]: { padding: "0 40px" },
}));

export const Page = styled("div")({
  backgroundColor: colors.cream,
  color: colors.ink,
});

// ───── hero ─────

export const Hero = styled("section")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  backgroundColor: colors.inkDeep,
  color: colors.white,
  // The glow behind the stats: a blurred teal ellipse.
  "&::before": {
    content: '""',
    position: "absolute",
    zIndex: -1,
    top: 633,
    left: "calc(50% - 280px)",
    width: 560,
    height: 480,
    borderRadius: "50%",
    backgroundColor: "rgba(31, 146, 147, 0.55)",
    filter: "blur(120px)",
  },
  [theme.breakpoints.up("md")]: {
    "&::before": { top: 760, left: "calc(50% - 600px)", width: 1200, height: 620 },
  },
}));

/** The bar of the public header: full width, with a hairline under it. */
export const NavBar = styled("header")({
  borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
});

export const Nav = styled(Inner)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingTop: 14,
  paddingBottom: 14,
  [theme.breakpoints.up("md")]: { paddingTop: 20, paddingBottom: 20 },
}));

export const Logo = styled(RouterLink)({
  display: "inline-flex",
  "&:focus-visible": { outline: `2px solid ${colors.white}`, outlineOffset: 2 },
});

export const HeroContent = styled(Inner)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 24,
  paddingTop: 32,
  paddingBottom: 56,
  textAlign: "center",
  [theme.breakpoints.up("md")]: { gap: 28, paddingTop: 88, paddingBottom: 96 },
}));

export const Announcement = styled("p")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "6px 14px 6px 6px",
  backgroundColor: "rgba(255, 255, 255, 0.04)",
  border: "1px solid rgba(255, 255, 255, 0.14)",
  borderRadius: 999,
  fontSize: "0.75rem",
  fontWeight: 500,
  lineHeight: "16px",
  color: colors.softOnDark,
  [theme.breakpoints.up("md")]: { fontSize: "0.875rem" },
  "a&:hover": { borderColor: "rgba(255, 255, 255, 0.3)" },
  "& b": {
    ...mono,
    padding: "3px 9px",
    backgroundColor: colors.lime,
    borderRadius: 999,
    fontSize: "0.6875rem",
    lineHeight: "14px",
    letterSpacing: "0.08em",
    color: colors.ink,
  },
}));

/** The beta pill of the landing: a link down to the clubs card. */
export const BetaLink = Announcement.withComponent("a");

export const Title = styled("h1")(({ theme }) => ({
  maxWidth: 350,
  fontFamily: fonts.heading,
  fontSize: "2.5rem",
  fontWeight: 800,
  lineHeight: 0.94,
  letterSpacing: "-0.04em",
  em: { fontStyle: "normal", color: colors.lime },
  [theme.breakpoints.up("md")]: { maxWidth: 760, fontSize: "4.5rem" },
}));

/** The headline of the main landing: 100px on a wide desktop, and it breaks only where the markup does. */
export const HomeTitle = styled(Title)(({ theme }) => ({
  paddingBottom: 12,
  [theme.breakpoints.up("md")]: {
    maxWidth: 1200,
    paddingBottom: 16,
    fontSize: "clamp(3.5rem, 6.95vw, 6.25rem)",
  },
}));

export const Lead = styled("p")(({ theme }) => ({
  maxWidth: 350,
  fontSize: "1.0625rem",
  lineHeight: 1.5,
  color: colors.softOnDark,
  [theme.breakpoints.up("md")]: { maxWidth: 560, fontSize: "1.25rem" },
}));

export const JoinBlock = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 14,
  width: "100%",
  maxWidth: 460,
});

export const PinLabel = styled("p")({
  ...mono,
  letterSpacing: "0.12em",
  color: colors.mint,
});

const textLink = {
  fontSize: "0.9375rem",
  fontWeight: 500,
  lineHeight: "20px",
  color: colors.softOnDark,
  "&:hover": { color: colors.white },
};

export const TextLink = styled(RouterLink)(textLink);
export const PlainLink = styled("a")(textLink);

/** The page links of the header: a desktop only, the phone has the cards and the footer. */
export const NavLinks = styled("nav")(({ theme }) => ({
  display: "none",
  [theme.breakpoints.up("md")]: { display: "flex", gap: 40 },
}));

export const NavActions = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: 16,
  [theme.breakpoints.up("md")]: { gap: 24 },
}));

export const SignIn = styled(TextLink)({ color: colors.white });

export const NavJoin = styled(LimeButton)(({ theme }) => ({
  minHeight: 40,
  padding: "10px 16px",
  [theme.breakpoints.up("md")]: { minHeight: 50, padding: "15px 22px" },
})) as typeof LimeButton;

export const Fineprint = styled("p")({
  ...mono,
  maxWidth: 350,
  lineHeight: 1.9,
  letterSpacing: "0.12em",
  color: colors.faintOnDark,
});

const hairline = "1px solid rgba(255, 255, 255, 0.1)";

export const Stats = styled("dl")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  borderTop: hairline,
  borderBottom: hairline,
  [theme.breakpoints.up("md")]: { display: "flex" },
}));

export const Stat = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column-reverse",
  justifyContent: "flex-end", // keeps the value on top when a label wraps
  gap: 10,
  padding: "24px 12px 24px 0",
  "&:nth-of-type(even)": { padding: "24px 0 24px 16px", borderLeft: hairline },
  "& dt": {
    fontSize: "0.9375rem",
    lineHeight: 1.45,
    color: colors.softOnDark,
  },
  "& dd": {
    fontFamily: fonts.heading,
    fontSize: "1.875rem",
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: "-0.03em",
  },
  [theme.breakpoints.up("md")]: {
    flex: "1 1 0", // the first column has no left padding, so it comes out the narrowest
    padding: "36px 32px",
    "&:first-of-type": { paddingLeft: 0 },
    "&:nth-of-type(even)": { padding: "36px 32px" },
    "&:not(:first-of-type)": { borderLeft: hairline },
    "& dd": { fontSize: "clamp(1.875rem, 3.06vw, 2.75rem)" },
  },
}));

// ───── light sections ─────

export const Section = styled("section")(({ theme }) => ({
  paddingTop: 72,
  "& > div": { display: "flex", flexDirection: "column", gap: 32 },
  [theme.breakpoints.up("md")]: { paddingTop: 120 },
}));

export const Eyebrow = styled("p")({
  ...mono,
  display: "flex",
  alignItems: "center",
  gap: 10,
  letterSpacing: "0.14em",
  color: colors.teal,
  "&::before": {
    content: '""',
    width: 8,
    height: 8,
    backgroundColor: "currentColor",
  },
});

export const Heading = styled("h2")(({ theme }) => ({
  fontFamily: fonts.heading,
  fontSize: "2.25rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.035em",
  [theme.breakpoints.up("md")]: { maxWidth: 760, fontSize: "3.5rem" },
}));

/** A section of the main landing: more air on a desktop, and the content sits 64px under its header. */
export const Block = styled(Section)(({ theme }) => ({
  [theme.breakpoints.up("md")]: { paddingTop: 140, "& > div": { gap: 64 } },
}));

/** Eyebrow and heading of a section; the heading is 64px on a wide desktop. */
export const HeadGroup = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 24,
  [theme.breakpoints.up("md")]: {
    "& h2": { maxWidth: 820, fontSize: "clamp(2.5rem, 4.45vw, 4rem)" },
  },
}));

/** Mission header: on a desktop the paragraph sits right of the heading, level with its last line. */
export const MissionHead = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 20,
  [theme.breakpoints.up("md")]: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 32,
    "& > p": { flex: "none", width: 340, fontSize: "1.125rem" },
  },
}));

export const Cards = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)", // a wide picture inside a card must not widen the column
  gap: 16,
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 24 },
}));

export const AudienceCard = styled("article")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 20,
  padding: "28px 24px",
  scrollMarginTop: 16,
  borderRadius: 24,
  backgroundColor: colors.white,
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.875rem",
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  "& p:not(:first-of-type)": {
    fontSize: "1rem",
    lineHeight: 1.55,
    color: colors.inkSoft,
  },
  "&[data-tone='dark']": {
    backgroundColor: colors.ink,
    color: colors.white,
    "& p:not(:first-of-type)": { color: colors.softOnDark },
    "& > p:first-of-type": { color: colors.lime },
  },
  [theme.breakpoints.up("md")]: {
    padding: 48,
    borderRadius: 28,
    "& h3": { fontSize: "2.5rem" },
    "& p:not(:first-of-type)": { fontSize: "1.0625rem" },
  },
}));

/** A picture of the product at the foot of a card: it fills the box from the top left, and "phone" stays life-size and centred. */
export const Visual = styled("div")(({ theme }) => ({
  alignSelf: "stretch",
  height: 300,
  overflow: "hidden",
  borderRadius: 18,
  "& img": {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "left top",
  },
  "&[data-shot='phone']": {
    display: "flex",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)", // the picture is narrower than a wide one-column card
    "& img": { flex: "none", width: 492, maxWidth: "none", borderRadius: "inherit" }, // the picture has its own rounded corners
  },
  [theme.breakpoints.up("md")]: { height: 380 },
}));

export const Mission = styled("p")({
  fontSize: "1rem",
  lineHeight: 1.55,
  color: colors.inkSoft,
  maxWidth: 560,
});

export const Principles = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 24,
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(3, 1fr)" },
}));

/** Icon and text side by side on a phone, stacked on a desktop. */
export const Principle = styled("article")(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: 16,
  "& > span": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 44,
    height: 44,
    backgroundColor: colors.lime,
    borderRadius: 12,
  },
  "& > div": { display: "flex", flexDirection: "column", gap: 6 },
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.25rem",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  "& p": { fontSize: "1rem", lineHeight: 1.5, color: colors.inkSoft },
  [theme.breakpoints.up("md")]: {
    flexDirection: "column",
    gap: 20,
    padding: 28,
    "& > span": { width: 48, height: 48 },
    "& > div": { gap: 8 },
    "& h3": { fontSize: "1.625rem" },
  },
}));

// ───── join band ─────

export const Band = styled("div")({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  display: "flex",
  flexDirection: "column",
  gap: 28,
  padding: "36px 24px",
  borderRadius: 24,
  backgroundColor: colors.ink,
  color: colors.white,
  "&::before": {
    content: '""',
    position: "absolute",
    zIndex: -1,
    top: -160,
    left: -120,
    width: 620,
    height: 380,
    backgroundColor: "rgba(24, 128, 121, 0.55)",
    filter: "blur(80px)",
  },
  "& h2": {
    marginBottom: 16,
    fontFamily: fonts.heading,
    fontSize: "2rem",
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: "-0.025em",
  },
  "& p": { fontSize: "1rem", lineHeight: 1.55, color: colors.softOnDark },
  "& form": { maxWidth: 420 },
  "& form + a": { marginTop: 14, display: "inline-block" },
});

// ───── footer ─────

export const Footer = styled("footer")(({ theme }) => ({
  marginTop: 72,
  paddingTop: 56,
  overflow: "hidden",
  backgroundColor: colors.inkDeep,
  color: colors.white,
  "& > div": { containerType: "inline-size" }, // the wordmark is sized in cqw: it fills the page width
  [theme.breakpoints.up("md")]: { marginTop: 140, paddingTop: 96 },
}));

export const FooterTop = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 40,
  "& > div:first-of-type": { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 },
  "& > div:first-of-type > p": { fontSize: "0.9375rem", lineHeight: 1.55, color: colors.softOnDark },
  [theme.breakpoints.up("md")]: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
}));

export const FooterColumns = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "36px 32px",
  "& nav": { display: "flex", flexDirection: "column", gap: 14 },
  "& h3": { ...mono, letterSpacing: "0.12em", color: colors.faintOnDark },
  "& a": { color: colors.white, fontSize: "0.9375rem", fontWeight: 500, lineHeight: "20px" },
  "& a:hover": { textDecoration: "underline" },
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(2, auto)", columnGap: 96 },
}));

export const FooterBottom = styled("div")(({ theme }) => ({
  marginTop: 40,
  padding: "24px 0",
  borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  fontSize: "0.875rem",
  lineHeight: "18px",
  color: colors.faintOnDark,
  [theme.breakpoints.up("md")]: { marginTop: 64 },
}));

export const Wordmark = styled("p")(({ theme }) => ({
  marginTop: 40,
  overflow: "hidden",
  whiteSpace: "nowrap",
  fontFamily: fonts.heading,
  fontSize: "20.5cqw", // the word plus the tracking after its last letter fills the width
  fontWeight: 800,
  lineHeight: 0.8,
  letterSpacing: "-0.06em",
  color: "#0e2a2f",
  userSelect: "none",
  [theme.breakpoints.up("md")]: { marginTop: 64, fontSize: "21.1cqw" }, // the optical size of the font tightens the letters as they grow
}));
