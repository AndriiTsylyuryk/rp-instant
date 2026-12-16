import { alpha, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { FansTitle, Steps } from "./ForFans.styles";
import { Block, Heading, HeroContent, TextLink } from "./Landing.styles";

/** The stats band follows, close under the hero picture. */
export const ClubsHeroContent = styled(HeroContent)(({ theme }) => ({
  paddingBottom: 44,
  [theme.breakpoints.up("md")]: { paddingBottom: 56 },
}));

/** A pixel under the 96px of the design: the browser sets the line a little wider, and it would wrap. */
export const ClubsTitle = styled(FansTitle)(({ theme }) => ({
  [theme.breakpoints.up("md")]: { fontSize: "clamp(3.5rem, 6.55vw, 5.9375rem)" },
}));

/** A block that keeps its space below too: the next one starts on another background, or has none above. */
export const ClosedBlock = styled(Block)(({ theme }) => ({
  paddingBottom: 72,
  [theme.breakpoints.up("md")]: { paddingBottom: 140 },
}));

/** The white "why" band; its benefits are cards on a desktop. */
export const WhyBlock = styled(ClosedBlock)(({ theme }) => ({
  backgroundColor: colors.white,
  [theme.breakpoints.up("md")]: { "& article": { borderRadius: 20, backgroundColor: colors.cream } },
}));

/** 34px on a phone, so the first sentence keeps its line; on a desktop the size comes from HeadGroup. */
export const WhyHeading = styled(Heading)({ fontSize: "2.125rem" });

export const FourSteps = styled(Steps)(({ theme }) => ({
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(2, 1fr)" },
  [theme.breakpoints.up("lg")]: { gridTemplateColumns: "repeat(4, 1fr)" },
}));

/** The dark card about the club backend: the pitch, and a screenshot that runs off its corner. */
export const Backend = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 32,
  padding: "28px 0 0 24px",
  overflow: "hidden",
  borderRadius: 24,
  backgroundColor: colors.ink,
  color: colors.white,
  "& > div": { display: "flex", flexDirection: "column", gap: 20, paddingRight: 24 },
  "& h3": { fontFamily: fonts.heading, fontSize: "1.875rem", fontWeight: 700, lineHeight: 1.02 },
  "& > div > p:not(:first-of-type)": { fontSize: "1rem", lineHeight: 1.55, color: colors.softOnDark },
  "& figure": { position: "relative", height: 280 },
  "& img": { position: "absolute", top: 0, left: 0, width: "max(402px, 100%)", maxWidth: "none", height: "auto" },
  [theme.breakpoints.up("md")]: {
    flexDirection: "row",
    gap: 56,
    padding: "56px 0 0 56px",
    "& > div": { flex: "none", width: "min(440px, 50%)", paddingRight: 0, paddingBottom: 56 },
    "& h3": { fontSize: "2.75rem" },
    "& > div > p:not(:first-of-type)": { fontSize: "1.0625rem" },
    "& figure": { flex: 1, minWidth: 0, height: "auto" },
    "& img": { width: 648, height: "100%", minHeight: 454, objectFit: "cover", objectPosition: "left top" },
  },
}));

/** The closing band: the pitch and the email card, with a glow from the left. It runs into the footer. */
export const ContactBand = styled("section")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  padding: "72px 0",
  backgroundColor: colors.ink,
  color: colors.white,
  "&::before": {
    content: '""',
    position: "absolute",
    zIndex: -1,
    top: 461,
    left: "calc(50% - 455px)",
    width: 620,
    height: 480,
    borderRadius: "50%",
    backgroundColor: alpha(colors.tealBar, 0.4),
    filter: "blur(120px)",
  },
  "& > div": { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", alignItems: "center", gap: 40 },
  "& > div > div:first-of-type": { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 },
  "& h2": { fontFamily: fonts.heading, fontSize: "2.25rem", fontWeight: 700, lineHeight: 1 },
  "& > div > div:first-of-type > p:not(:first-of-type)": { fontSize: "1rem", lineHeight: 1.55, color: colors.softOnDark },
  "& + footer": { marginTop: 0 },
  [theme.breakpoints.up("md")]: {
    padding: "140px 0",
    "&::before": { top: 300, left: "calc(50% - 1020px)", width: 1000, height: 600 },
    "& > div": { gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" },
    "& h2": { fontSize: "clamp(2.5rem, 4.45vw, 4rem)" },
    "& > div > div:first-of-type > p:not(:first-of-type)": { maxWidth: 500, fontSize: "1.125rem" },
  },
  [theme.breakpoints.up("lg")]: { "& > div": { gridTemplateColumns: "minmax(0, 1fr) 560px", gap: 80 } },
}));

export const ClubSignIn = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 4,
  paddingTop: 8,
  fontSize: "0.9375rem",
  color: colors.softOnDark,
  [theme.breakpoints.up("md")]: { flexDirection: "row", flexWrap: "wrap", columnGap: 8 },
}));

export const ClubSignInLink = styled(TextLink)({
  color: colors.lime,
  textDecoration: "underline",
  "&:hover": { color: colors.lime },
});

export const EmailCard = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 20,
  padding: "28px 24px",
  borderRadius: 20,
  backgroundColor: colors.cream,
  color: colors.ink,
  "& > p:first-of-type": {
    fontFamily: fonts.mono,
    fontSize: "0.75rem",
    fontWeight: 500,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: colors.teal,
  },
  "& > p:not(:first-of-type)": { fontSize: "1rem", lineHeight: 1.55, color: colors.inkSoft },
  "& svg": { color: colors.teal },
  "& > a:last-of-type": { alignSelf: "stretch" },
  "& > a.Mui-focusVisible": { outlineColor: colors.ink }, // the lime ring of the button is lost on cream
  [theme.breakpoints.up("md")]: {
    padding: 40,
    "& > p:not(:first-of-type)": { fontSize: "1.0625rem" },
  },
}));
