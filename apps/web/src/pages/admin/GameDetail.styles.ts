import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

/** Eyebrow and title, then the card 28px below. An ended game (`data-done`) starts higher and packs closer. */
export const Page = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 24,
  [theme.breakpoints.up("md")]: {
    gap: 28,
    paddingTop: 8,
    "&[data-done]": { gap: 24, paddingTop: 0 },
  },
}));

export const Head = styled("header")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
});

/** The small mono caps of the design, as on the Games screen. */
export const Eyebrow = styled("p")(({ theme }) => ({
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  // A long "date · game" wraps on a phone: give its lines room there, the drawn 11px on a desktop.
  lineHeight: "16px",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: colors.teal,
  [theme.breakpoints.up("md")]: { lineHeight: "11px" },
}));

export const Title = styled("h1")(({ theme }) => ({
  overflowWrap: "anywhere",
  [theme.breakpoints.up("md")]: { fontSize: "2.5rem" },
}));

export const Note = styled("p")({
  fontSize: "0.875rem",
  color: colors.muted,
});

/** The white card the game is run from. */
export const Stage = styled("section")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 24,
  padding: "32px 20px",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  textAlign: "center",
  [theme.breakpoints.up("sm")]: { padding: "40px 32px" },
  [theme.breakpoints.up("md")]: { gap: 30, padding: 56 },
}));

export const Clock = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  maxWidth: "100%",
});

/** "3:00", "20:45" or "Live": the big teal figure. */
export const Digits = styled("p")(({ theme }) => ({
  fontFamily: fonts.heading,
  fontWeight: 800,
  fontSize: "4.5rem",
  lineHeight: 0.9,
  letterSpacing: "-0.02em",
  color: colors.teal,
  whiteSpace: "nowrap",
  [theme.breakpoints.up("sm")]: { fontSize: "6rem" },
  [theme.breakpoints.up("md")]: { fontSize: "7.5rem" },
}));

/** The colon and the digit before it are spaced wider than the rest, as drawn. */
export const Colon = styled("span")({ letterSpacing: "0.05em" });

export const Caption = styled("p")({
  paddingTop: 14,
  fontSize: "1.125rem",
  lineHeight: "18px",
  fontWeight: 600,
  color: colors.ink,
});

export const Hint = styled("p")({
  maxWidth: 620,
  fontSize: "1rem",
  lineHeight: "24px",
  color: colors.muted,
});

export const Controls = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 14,
});

/** The gradient one is the big call to action; the white one is the same button, quieter. */
export const StartButton = styled(Button)(({ theme }) => ({
  gap: 2,
  minHeight: 56,
  padding: "0 32px",
  borderRadius: 999,
  fontSize: "1.125rem",
  fontWeight: 700,
  letterSpacing: 0,
  whiteSpace: "nowrap",
  "&.MuiButton-contained": {
    [theme.breakpoints.up("md")]: { minHeight: 72, padding: "0 48px", fontSize: "1.375rem" },
  },
})) as typeof Button;

export const Extras = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: "0 8px",
});

/** "End game" and "Open big screen": text buttons, tall enough to hit. */
export const TextAction = styled(Button)({
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  fontSize: "0.9375rem",
  letterSpacing: 0,
}) as typeof Button;

/* An ended game: three figures, then the winner and the engagement beside the top five. */

const RING = "0 0 0 1px rgba(8, 34, 39, 0.06)";

/** Two columns with the odd last figure across both; all five in a row only where a label fits (lg). */
export const Figures = styled("dl")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "& > :last-child": { gridColumn: "1 / -1" },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    "& > :last-child": { gridColumn: "auto" },
  },
}));

export const Figure = styled("div")(({ theme }) => ({
  padding: "22px 24px",
  borderRadius: 14,
  backgroundColor: colors.white,
  boxShadow: RING,
  "& dt": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: "11px",
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: colors.muted,
  },
  "& dd": {
    paddingTop: 12,
    fontFamily: fonts.heading,
    fontSize: "2rem",
    fontWeight: 800,
    lineHeight: "40px",
    letterSpacing: "-0.02em",
    color: colors.ink,
    [theme.breakpoints.up("sm")]: { fontSize: "2.5rem" },
  },
}));

/**
 * Winner, engagement and top five are placed by area: the top five sits beside the other two from
 * a tablet up and between them on a phone.
 */
export const Results = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateAreas: '"winner" "top" "engagement"',
  gap: 22,
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "472px minmax(0, 1fr)",
    gridTemplateAreas: '"winner top" "engagement top"',
    alignItems: "start",
  },
}));

export const NoScore = styled(Note)({ gridArea: "winner" });

/** Wraps the engagement card, which is built on its own. */
export const Slot = styled("div")({ gridArea: "engagement", minWidth: 0 });

export const Winner = styled("div")(({ theme }) => ({
  gridArea: "winner",
  display: "flex",
  flexDirection: "column",
  gap: 14,
  padding: 24,
  borderRadius: 16,
  backgroundColor: colors.tealTint,
  "& strong": {
    fontFamily: fonts.heading,
    fontSize: "2rem",
    fontWeight: 800,
    lineHeight: "40px",
    letterSpacing: "-0.02em",
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& > p:last-child": {
    fontSize: "1.0625rem",
    lineHeight: "17px",
    fontWeight: 600,
    color: colors.inkSoft,
  },
  [theme.breakpoints.up("sm")]: { padding: 28, "& strong": { fontSize: "2.5rem" } },
}));

export const Board = styled("ol")({
  gridArea: "top",
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: 14,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: RING,
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: 16,
    minHeight: 46,
    padding: "8px 16px",
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  "& span": {
    flexShrink: 0,
    width: 22,
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    lineHeight: "13px",
    color: colors.muted,
  },
  "& strong": {
    flex: 1,
    minWidth: 0,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 600,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& b": {
    fontFamily: fonts.heading,
    fontSize: "0.9375rem",
    lineHeight: "15px",
    fontWeight: 700,
    color: colors.ink,
  },
});
