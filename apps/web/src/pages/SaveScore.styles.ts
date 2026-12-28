import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { colors, fonts } from "../theme/theme";

export const Root = styled("div")({
  display: "flex",
  flexDirection: "column",
  // The screen below the header and inside the paddings of the layout.
  minHeight: "calc(100svh - 116px)",
});

export const Lead = styled("p")({
  padding: "12px 0 20px",
  fontSize: "0.9375rem",
  lineHeight: 1.5,
  color: colors.muted,
  "& strong": { color: colors.ink },
});

export const NotNow = styled(Button)({
  marginTop: 12,
  color: colors.muted,
});

/** Figma 1n1 "Sisering promo": a club's supporters' circle, under "Not now". */
export const SupportCard = styled("section")({
  display: "flex",
  alignItems: "center",
  gap: 16,
  marginTop: 32, // "Not now" keeps 20px under it, the card 12px above
  padding: 18,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: `0 0 0 1px ${colors.ringSoft}`,
  "& img": { flexShrink: 0 },
  "& > div": { display: "grid", gap: 6, minWidth: 0 },
  "& h2": {
    fontFamily: fonts.heading,
    fontSize: "1.125rem",
    fontWeight: 700,
    lineHeight: "22px",
    color: colors.ink,
  },
  "& p": { fontSize: "0.8125rem", lineHeight: "19px", color: colors.muted },
  "& a": {
    justifySelf: "start",
    fontSize: "0.9375rem",
    fontWeight: 600,
    lineHeight: "20px",
    color: colors.tealLink,
    "&:hover": { textDecoration: "underline" },
  },
});

/** The small link for clubs, at the bottom of the screen. */
export const ClubLink = styled(Link)({
  marginTop: "auto",
  paddingTop: 12,
  alignSelf: "center",
  textAlign: "center",
  fontSize: "0.8125rem",
  fontWeight: 600,
  color: colors.muted,
  "&:hover": { color: colors.ink },
});
