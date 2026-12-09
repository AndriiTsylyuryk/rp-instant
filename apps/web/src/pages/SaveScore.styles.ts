import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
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

export const ClubCard = styled("section")({
  marginTop: "auto",
  padding: "18px 20px",
  borderRadius: 16,
  backgroundColor: colors.ink,
  backgroundImage:
    "radial-gradient(circle 110px at calc(100% - 20px) 10px, #0f6467, #0b4448 45%, transparent 72%)",
  color: "#c5d2d3",
  fontSize: "0.8125rem",
  "& h2": {
    margin: "8px 0 6px",
    fontFamily: fonts.heading,
    fontSize: "1.25rem",
    fontWeight: 800,
    letterSpacing: "-0.03em",
    color: colors.white,
  },
  "& p": { marginBottom: 14 },
});

export const Eyebrow = styled("span")({
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: colors.lime,
});

export const ClubButton = styled(Button)({
  backgroundColor: colors.white,
  backgroundImage: "none",
  color: colors.ink,
  "&:hover": { backgroundColor: colors.lime },
});

export const NotNow = styled(Button)({
  marginTop: 12,
  color: colors.muted,
});
