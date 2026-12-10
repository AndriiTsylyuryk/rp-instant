import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { Eyebrow, HeroContent } from "./Landing.styles";

export const FansHeroContent = styled(HeroContent)(({ theme }) => ({
  paddingBottom: 56,
  [theme.breakpoints.up("md")]: { paddingBottom: 96 },
}));

export const DarkEyebrow = styled(Eyebrow)({ color: colors.lime });

export const Steps = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: 16,
  listStyle: "none",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(3, 1fr)" },
}));

export const Step = styled("li")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
  padding: 28,
  borderRadius: 20,
  backgroundColor: colors.white,
  "& > span": {
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    fontWeight: 500,
    letterSpacing: "0.14em",
    color: colors.teal,
  },
  "& h3": {
    fontFamily: fonts.heading,
    fontSize: "1.625rem",
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  "& p": { fontSize: "1rem", lineHeight: 1.55, color: colors.inkSoft },
});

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
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: "-0.035em",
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
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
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
    fontWeight: 800,
    overflowWrap: "anywhere",
    color: colors.white,
  },
});
