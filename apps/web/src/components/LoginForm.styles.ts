import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/** Holds Google's own button, which is at most 400px wide. */
export const GoogleSlot = styled("div")({
  display: "flex",
  justifyContent: "center",
  minHeight: 44,
});

/** "OR" between two lines. */
export const Divider = styled("p")({
  display: "flex",
  alignItems: "center",
  gap: 12,
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  letterSpacing: "0.2em",
  color: colors.muted,
  "&::before, &::after": {
    content: '""',
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
});

export const Consent = styled("label")({
  display: "flex",
  alignItems: "flex-start",
  gap: 8,
  fontSize: "0.875rem",
  "& input": {
    width: 18,
    height: 18,
    flexShrink: 0,
    accentColor: colors.teal,
  },
});
