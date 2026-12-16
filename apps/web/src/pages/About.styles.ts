import { alpha, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { AudienceCard, Hero, Inner, Title } from "./Landing.styles";

const label = {
  fontFamily: fonts.mono,
  fontSize: "0.75rem",
  fontWeight: 500,
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
};

/** The hero of the about page: a soft glow in the top left corner. */
export const AboutHero = styled(Hero)(({ theme }) => ({
  // the design places the glow 160px above the text block, which starts under the 69px (91px) header
  "&::before": {
    top: -91,
    left: "calc(50% - 415px)",
    width: 600,
    height: 420,
    backgroundColor: alpha(colors.tealBar, 0.3),
    filter: "blur(110px)",
  },
  [theme.breakpoints.up("md")]: {
    "&::before": { top: -69, left: "calc(50% - 920px)", width: 900, height: 520 },
  },
}));

export const AboutHeroContent = styled(Inner)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 28,
  paddingTop: 32,
  paddingBottom: 72,
  [theme.breakpoints.up("md")]: { paddingTop: 88, paddingBottom: 160 },
}));

export const AboutTitle = styled(Title)(({ theme }) => ({
  paddingBottom: 8,
  lineHeight: 0.98,
  [theme.breakpoints.up("md")]: {
    maxWidth: 1150,
    paddingBottom: 16,
    fontSize: "clamp(3.5rem, 6.1vw, 5.5rem)",
    "& em": { display: "block" },
  },
}));

/** Mission and vision: the audience card of the landing with a bigger statement. */
export const Statement = styled(AudienceCard)(({ theme }) => ({
  "& h2": { fontFamily: fonts.heading, fontSize: "1.875rem", fontWeight: 700, lineHeight: 1.05 },
  [theme.breakpoints.up("md")]: {
    gap: 24,
    padding: 40,
    "& h2": { fontSize: "clamp(2rem, 3.2vw, 2.75rem)" },
    "& p:not(:first-of-type)": { fontSize: "1.125rem" },
  },
  [theme.breakpoints.up("lg")]: { padding: 56 },
}));

export const TeamCard = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 24,
  padding: "28px 24px",
  borderRadius: 24,
  backgroundColor: colors.white,
  lineHeight: "normal",
  "& hr": { border: 0, height: 1, backgroundColor: alpha(colors.ink, 0.08) },
  [theme.breakpoints.up("md")]: { gap: 36, padding: "40px 48px", borderRadius: 28 },
}));

export const People = styled("ul")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 20,
  "& li": { display: "flex", alignItems: "center", gap: 12 },
  "& li > div": { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 },
  "& p": {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontFamily: fonts.heading,
    fontSize: "1.25rem",
    fontWeight: 600,
  },
  "& li > div > span": { ...label, fontSize: "0.6875rem", letterSpacing: "0.1em", color: colors.faintOnDark },
  [theme.breakpoints.up("md")]: { flexDirection: "row", flexWrap: "wrap", gap: 48 },
}));

export const Initial = styled("span")({
  display: "grid",
  placeItems: "center",
  flex: "none",
  width: 44,
  height: 44,
  borderRadius: "50%",
  backgroundImage: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.mint} 50%)`,
  fontFamily: fonts.heading,
  fontSize: "1.125rem",
  fontWeight: 700,
});

export const LinkedInLink = styled("a")({
  display: "grid",
  placeItems: "center",
  width: 24,
  height: 24,
  borderRadius: 6,
  backgroundColor: colors.ink,
  "&:focus-visible": { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
});

export const WorkedAt = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "10px 48px",
  "& > p": { ...label, width: "100%", color: colors.muted },
  "& ul": { display: "flex", flexWrap: "wrap", gap: "10px 20px" },
  "& li": { fontFamily: fonts.heading, fontSize: "1.25rem", fontWeight: 700 },
  [theme.breakpoints.up("md")]: {
    "& > p": { width: "auto" },
    "& ul": { flex: "1 1 0", gap: "10px 32px" }, // beside the label, whatever the names measure
    "& li": { fontSize: "1.5rem" },
  },
  [theme.breakpoints.up("lg")]: { "& ul": { justifyContent: "space-between", gap: "10px 24px" } },
}));

/** The closing card: the invitation on the left, the address and the button on the right. */
export const TalkBand = styled("div")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  display: "flex",
  flexDirection: "column",
  gap: 28,
  padding: "28px 24px",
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
    borderRadius: "50%",
    backgroundColor: alpha(colors.teal, 0.55),
    filter: "blur(80px)",
  },
  "& > div": { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 },
  "& h2": { fontFamily: fonts.heading, fontSize: "2rem", fontWeight: 700, lineHeight: 1.05 },
  "& > div:first-of-type > p": { fontSize: "1rem", lineHeight: 1.55, color: colors.softOnDark },
  "& > div:last-of-type": { gap: 14 },
  "& > div:last-of-type > p": { ...label, color: colors.mint },
  "& svg": { color: colors.lime },
  [theme.breakpoints.up("md")]: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 48,
    padding: 72,
    borderRadius: 32,
    "& h2": { fontSize: "3.5rem" },
    "& > div:first-of-type > p": { maxWidth: 540, fontSize: "1.125rem" },
    "& > div:last-of-type": { flex: "none", alignItems: "flex-end" },
  },
}));
