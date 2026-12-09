import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Winner = styled("div")({
  padding: "20px 18px",
  borderRadius: 16,
  backgroundColor: colors.ink,
  backgroundImage:
    "radial-gradient(circle 130px at calc(100% - 30px) 40px, #0f6467, #0b4448 45%, transparent 72%)",
  color: "#c5d2d3",
  fontSize: "0.875rem",
});

export const Eyebrow = styled("p")({
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: colors.lime,
});

export const WinnerName = styled("p")({
  margin: "10px 0 8px",
  fontFamily: fonts.heading,
  fontSize: "2.125rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.045em",
  color: colors.white,
});

export const Place = styled("p")({
  paddingTop: 20,
  textAlign: "center",
  fontFamily: fonts.heading,
  fontSize: "2.75rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.04em",
});

export const Actions = styled("div")({
  marginTop: "auto",
  paddingTop: 16,
});
