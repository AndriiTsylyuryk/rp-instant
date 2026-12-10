import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/** The whole page turns dark, with a glow in the top right corner. */
export const background = {
  backgroundColor: colors.ink,
  backgroundImage:
    "radial-gradient(circle 320px at calc(50% + 165px) 130px, #0f6467, #0b4448 45%, transparent 72%)",
  backgroundRepeat: "no-repeat",
};

export const Root = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 32,
  // The screen below the header and inside the paddings of the layout.
  minHeight: "calc(100svh - 116px)",
  color: colors.white,
  textAlign: "center",
  overflowWrap: "anywhere",
  // The timer box is a square for the hidden ring; keep only the digits' height.
  "& .game-timer": { margin: "-80px 0" },
  "& .game-timer-text": {
    fontFamily: fonts.heading,
    fontSize: "6rem",
    lineHeight: 1,
    fontWeight: 800,
    letterSpacing: "-0.05em",
    whiteSpace: "nowrap",
    color: colors.lime,
    // 10 minutes and more is one digit wider: shrink so it fits a narrow phone.
    "&[data-long]": { fontSize: "min(6rem, 17vw)" },
  },
  "& .game-timer-colon": { margin: "0 0.1em" },
});

export const Badge = styled("span")({
  // With the auto margin of Note, this centers the block between header and note.
  marginTop: "auto",
  display: "grid",
  placeItems: "center",
  width: 60,
  height: 60,
  borderRadius: 16,
  backgroundColor: colors.lime,
  color: colors.ink,
  fontSize: "1.75rem",
  fontWeight: 700,
});

export const Label = styled("p")({
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: colors.mutedOnDark,
});

export const Stats = styled("div")({
  display: "flex",
  "& > div": { padding: "0 28px" },
  "& > div + div": { borderLeft: "1px solid #364b4f" },
});

export const Value = styled("p")({
  fontFamily: fonts.heading,
  fontSize: "1.75rem",
  fontWeight: 800,
  fontVariantNumeric: "tabular-nums",
});

export const Note = styled("p")({
  marginTop: "auto",
  fontSize: "0.8125rem",
  color: colors.mutedOnDark,
});
