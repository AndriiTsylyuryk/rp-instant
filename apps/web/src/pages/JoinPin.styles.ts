import { alpha, styled } from "@mui/material/styles";
import rings from "../assets/join-rings.svg";
import { colors } from "../theme/theme";
import { Hero, HeroContent, Page, Title } from "./Landing.styles";

export const JoinPage = styled(Page)({
  backgroundColor: colors.inkDeep,
  color: colors.white,
  "& > footer": { marginTop: 0 }, // the page is dark down to the footer
});

/** The dark stage of the PIN card: a teal glow, rings around it and a touch of lime. */
export const JoinStage = styled(Hero)(({ theme }) => ({
  "&::before, &::after": { content: '""', position: "absolute", zIndex: -1 },
  "&::before": {
    top: "calc(50% - 230px)",
    left: "calc(50% - 260px)",
    width: 520,
    height: 460,
    backgroundColor: alpha(colors.teal, 0.5),
    filter: "blur(100px)",
  },
  "&::after": {
    inset: 0,
    backgroundImage: `radial-gradient(220px 130px at 50% calc(50% + 67px), ${alpha(colors.lime, 0.1)}, transparent), url("${rings}")`,
    backgroundSize: "100% 100%, 720px 720px",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  },
  [theme.breakpoints.up("md")]: {
    "&::before": { top: "calc(50% - 300px)", left: "calc(50% - 450px)", width: 900, height: 620 },
    "&::after": { backgroundSize: "100% 100%, 1340px 1340px" },
  },
}));

export const JoinContent = styled(HeroContent)(({ theme }) => ({
  justifyContent: "center",
  // the whole screen under the header, so that a small phone does not push the button out of sight
  minHeight: "min(700px, 100svh - 69px)",
  paddingBottom: 32,
  [theme.breakpoints.up("md")]: { minHeight: 900, paddingBottom: 88 },
}));

export const JoinTitle = styled(Title)(({ theme }) => ({
  paddingBottom: 12,
  lineHeight: 1,
  [theme.breakpoints.up("md")]: { maxWidth: "none", paddingBottom: 16, fontSize: "clamp(3.5rem, 5.55vw, 5rem)" },
}));

export const PinCard = styled("form")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 16,
  width: "100%",
  maxWidth: 420,
  padding: "20px 16px",
  borderRadius: 20,
  border: `1px solid ${alpha(colors.white, 0.14)}`,
  backgroundColor: alpha(colors.white, 0.05),
  backdropFilter: "blur(12px)",
  boxShadow: "0 30px 80px rgba(0, 0, 0, 0.4)",
  textAlign: "left",
  [theme.breakpoints.up("md")]: { gap: 20, maxWidth: 660, padding: 32, borderRadius: 28 },
}));

export const SignInHint = styled("p")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 4,
  fontSize: "0.9375rem",
  color: colors.faintOnDark,
  "& a": { color: colors.lime, fontWeight: 600, textDecoration: "none" },
  "& a:focus-visible": { outline: `2px solid ${colors.lime}`, outlineOffset: 2 },
  [theme.breakpoints.up("md")]: { flexDirection: "row", gap: 8 },
}));
