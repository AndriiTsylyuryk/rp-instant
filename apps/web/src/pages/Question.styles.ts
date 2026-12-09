import { ButtonBase } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Root = styled("div")({
  display: "flex",
  flexDirection: "column",
  // Pull the bar up to the header and use narrower sides than the layout.
  margin: "-24px -8px 0",
  // The screen below the header, down to the bottom padding of the layout.
  minHeight: "calc(100svh - 92px)",
  overflowWrap: "anywhere",
});

/** Question number, nickname and score; the dark background is full width. */
export const Bar = styled("div")({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  gap: 8,
  margin: "0 -8px 16px",
  padding: "12px 12px 14px",
  backgroundColor: colors.ink,
  boxShadow: `0 0 0 100vmax ${colors.ink}`,
  clipPath: "inset(0 -100vmax)",
  color: "#c5d2d3",
  fontFamily: fonts.mono,
  fontSize: "0.75rem",
  "&::before": {
    content: '""',
    position: "absolute",
    inset: "0 0 auto",
    height: 1,
    // Shadows, unlike a wider box, add no horizontal scroll.
    backgroundColor: "#1c3438",
    boxShadow: "0 0 0 100vmax #1c3438",
    clipPath: "inset(0 -100vmax)",
  },
  "& > :last-child": { justifySelf: "end" },
});

export const WarmUp = styled("span")({
  color: colors.lime,
  letterSpacing: "0.12em",
});

export const Score = styled("span")({
  color: colors.white,
  fontFamily: fonts.heading,
  fontSize: "1rem",
  fontWeight: 800,
  "&[data-gained]": { color: colors.lime },
});

export const Card = styled("div")({
  display: "flex",
  alignItems: "flex-start",
  gap: 16,
  padding: "20px 18px",
  borderRadius: 16,
  backgroundColor: colors.ink,
  "& h1": {
    flex: 1,
    minWidth: 0,
    color: colors.white,
    fontSize: "1.375rem",
    fontWeight: 700,
    lineHeight: 1.25,
    letterSpacing: "-0.025em",
  },
  "& .game-timer": { margin: 0 },
  "& .game-timer path:first-of-type": { stroke: "rgba(255,255,255,0.12)" },
  "& .game-timer-text": {
    color: colors.lime,
    fontFamily: fonts.heading,
    fontSize: "1.4rem",
    fontWeight: 800,
  },
});

const option = {
  borderRadius: 12,
  border: `1px solid ${colors.border}`,
  backgroundColor: colors.white,
  fontWeight: 600,
  "&.Mui-focusVisible": { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
  '&[aria-pressed="true"]': { borderColor: "#1f9293", backgroundColor: "#e6f6f2" },
};

export const List = styled("div")({
  display: "grid",
  gap: 10,
  paddingTop: 12,
});

export const Row = styled(ButtonBase)({
  ...option,
  justifyContent: "flex-start",
  gap: 14,
  minHeight: 66,
  padding: "8px 16px",
  textAlign: "left",
  fontSize: "1rem",
  "& > span:first-of-type": {
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    width: 32,
    height: 32,
    borderRadius: 7,
    backgroundColor: colors.cream,
    color: "#3d5357",
    fontSize: "0.8125rem",
  },
  '&[aria-pressed="true"] > span:first-of-type': {
    backgroundColor: "#1f9293",
    color: colors.white,
  },
  // The other answers fade once one is picked.
  '&.Mui-disabled[aria-pressed="false"]': {
    borderColor: "#ecebe6",
    backgroundColor: "#f7f6f2",
    color: "#8b9899",
    "& > span:first-of-type": { backgroundColor: "#efede7", color: "#b3bcbc" },
  },
});

/** Promo warm-up: tiles instead of rows. */
export const Grid = styled(List)({
  gridTemplateColumns: "1fr 1fr",
});

export const Tile = styled(ButtonBase)({
  ...option,
  flexDirection: "column",
  gap: 10,
  minHeight: 120,
  minWidth: 0,
  padding: 12,
  fontFamily: fonts.heading,
  fontSize: "1.125rem",
  fontWeight: 800,
  "& small": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 400,
    color: colors.muted,
  },
  '&[aria-pressed="true"] small': { color: "#0e7d88" },
});

export const Status = styled("div")({
  paddingTop: 18,
  textAlign: "center",
  fontSize: "0.8125rem",
  color: colors.muted,
  "& strong": {
    display: "block",
    marginBottom: 8,
    color: colors.ink,
    fontFamily: fonts.heading,
    fontSize: "1.125rem",
  },
});

export const Footer = styled("p")({
  marginTop: "auto",
  paddingTop: 24,
  textAlign: "center",
  fontSize: "0.8125rem",
  color: colors.muted,
});

export const SponsorBadge = styled("span")({
  display: "inline-block",
  padding: "5px 10px",
  borderRadius: 999,
  border: "1px solid #f0dc9c",
  backgroundColor: "#fbf3dc",
  color: "#a47b00",
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  fontWeight: 500,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
});
