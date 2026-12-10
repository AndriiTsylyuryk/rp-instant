import { Link as RouterLink } from "react-router-dom";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

const mono = {
  fontFamily: fonts.mono,
  fontSize: "0.75rem",
  fontWeight: 500,
  lineHeight: "16px",
  textTransform: "uppercase" as const,
};

/** Page width: 20px of padding on a phone, the theme's container on a desktop. */
export const Inner = styled("div")(({ theme }) => ({
  width: "100%",
  maxWidth: 1212,
  margin: "0 auto",
  padding: "0 20px",
  [theme.breakpoints.up("md")]: { padding: "0 40px" },
}));

export const Page = styled("div")({
  backgroundColor: colors.cream,
  color: colors.ink,
});

// ───── hero ─────

export const Hero = styled("section")({
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  backgroundColor: colors.inkDeep,
  color: colors.white,
  "&::before": {
    content: '""',
    position: "absolute",
    zIndex: -1,
    top: 633,
    left: "calc(50% - 280px)",
    width: 560,
    height: 480,
    backgroundColor: "rgba(31, 146, 147, 0.55)",
    filter: "blur(120px)",
  },
});

export const Nav = styled(Inner)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  // Same box as the player header (PlayerLayout.styles) so the logo does not jump between pages.
  paddingTop: 16,
  paddingBottom: 16,
  paddingLeft: 24,
  paddingRight: 24,
  "& > a:last-of-type": { marginBlock: -6 }, // 40px button inside the 28px logo row
  [theme.breakpoints.up("md")]: { paddingLeft: 40, paddingRight: 40 },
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
  paddingTop: 48,
  textAlign: "center",
  [theme.breakpoints.up("md")]: { paddingTop: 96 },
}));

export const Announcement = styled("p")({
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
});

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
  maxWidth: 420,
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

export const Fineprint = styled("p")({
  ...mono,
  maxWidth: 350,
  lineHeight: 1.9,
  letterSpacing: "0.12em",
  color: colors.faintOnDark,
});

export const Stats = styled("dl")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  marginTop: 24,
  borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(4, 1fr)" },
}));

export const Stat = styled("div")({
  display: "flex",
  flexDirection: "column-reverse",
  justifyContent: "flex-end", // keeps the value on top when a label wraps
  gap: 10,
  padding: "24px 12px 24px 0",
  "&:nth-of-type(even)": { padding: "24px 0 24px 16px" },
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
});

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

export const Cards = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 16,
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "1fr 1fr" },
}));

export const AudienceCard = styled("article")({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 20,
  padding: 28,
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
});

export const Mission = styled("p")({
  fontSize: "1rem",
  lineHeight: 1.55,
  color: colors.inkSoft,
  maxWidth: 560,
});

export const Principles = styled("div")(({ theme }) => ({
  display: "grid",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(3, 1fr)", gap: 32 },
}));

export const Principle = styled("article")({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 14,
  padding: "12px 0 28px",
  "& > span": {
    display: "grid",
    placeItems: "center",
    width: 48,
    height: 48,
    backgroundColor: colors.lime,
    borderRadius: 12,
  },
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.625rem",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  "& p": { fontSize: "1rem", lineHeight: 1.5, color: colors.inkSoft },
});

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

export const Footer = styled("footer")({
  marginTop: 72,
  paddingTop: 56,
  overflow: "hidden",
  backgroundColor: colors.inkDeep,
  color: colors.white,
});

export const FooterTop = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 40,
  "& > div": { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 },
  "& > div > p": { fontSize: "0.9375rem", lineHeight: 1.55, color: colors.softOnDark },
  [theme.breakpoints.up("md")]: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
}));

export const FooterColumns = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "36px 32px",
  "& nav": { display: "flex", flexDirection: "column", gap: 14 },
  "& h3": { ...mono, letterSpacing: "0.12em", color: colors.faintOnDark },
  "& a": { color: colors.white, fontSize: "0.9375rem", fontWeight: 500, lineHeight: "20px" },
  "& a:hover": { textDecoration: "underline" },
});

export const FooterBottom = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 10,
  marginTop: 40,
  padding: "24px 0",
  borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  fontSize: "0.875rem",
  lineHeight: "18px",
  color: colors.faintOnDark,
  "& small": { ...mono, letterSpacing: "0.12em" },
});

export const Wordmark = styled("p")({
  overflow: "hidden",
  whiteSpace: "nowrap",
  fontFamily: fonts.heading,
  fontSize: "min(5.4rem, 19vw)",
  fontWeight: 800,
  lineHeight: 0.8,
  letterSpacing: "-0.06em",
  color: "#0e2a2f",
  userSelect: "none",
});
