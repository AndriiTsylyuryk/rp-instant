import { LinearProgress, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

/** The white card of the design, no wider than it needs on a big screen. */
export const Card = styled("section")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 16,
  maxWidth: 520,
  padding: 24,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  [theme.breakpoints.up("md")]: { padding: 30 },
}));

/** Small mono caps: the card's title and the caption of its field. */
const caps = {
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: colors.muted,
} as const;

export const Title = styled("h3")(caps);

/** Wraps the field, so the caption also names it for screen readers. */
export const Label = styled("label")({
  ...caps,
  display: "flex",
  flexDirection: "column",
  gap: 8,
  "& .MuiInputBase-root": {
    fontFamily: fonts.body,
    fontSize: "1rem",
    letterSpacing: "normal",
    textTransform: "none",
    color: colors.ink,
  },
});

/** "60%", then what it is of. */
export const Score = styled("p")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  columnGap: 12,
  fontFamily: fonts.heading,
  fontSize: "3rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.02em",
  color: colors.ink,
  "& span": {
    fontFamily: fonts.body,
    fontSize: "1.125rem",
    fontWeight: 600,
    letterSpacing: 0,
    color: colors.inkSoft,
  },
});

export const Bar = styled(LinearProgress)({
  height: 10,
  borderRadius: 5,
  backgroundColor: colors.line,
  "& .MuiLinearProgress-bar": { borderRadius: 5 },
});

export const Note = styled("p")({
  fontSize: "0.875rem",
  color: colors.muted,
});

export const Row = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  gap: "12px 16px",
});

export const Field = styled(TextField)({
  width: 128,
  "& input": { height: 36, padding: "0 14px", boxSizing: "border-box" },
});

export const Hint = styled("p")({
  flex: "1 1 200px",
  fontSize: "0.75rem",
  lineHeight: "18px",
  color: colors.muted,
});
