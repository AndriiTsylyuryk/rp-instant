import { IconButton, TextField } from "@mui/material";
import { alpha, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/** The dimmed page behind a dialog; it scrolls when the dialog is taller than the screen. */
export const Overlay = styled("div")(({ theme }) => ({
  position: "fixed",
  inset: 0,
  zIndex: theme.zIndex.modal,
  display: "flex",
  overflowY: "auto",
  padding: 16,
  backgroundColor: alpha(colors.ink, 0.45),
}));

/** The white card: its children sit 22px apart. */
export const Card = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 22,
  width: "100%",
  margin: "auto", // centres it, and keeps the top reachable when it is taller than the screen
  padding: 20,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: `0 30px 40px ${alpha(colors.ink, 0.5)}`,
  outline: "none",
  [theme.breakpoints.up("sm")]: { padding: 32 },
}));

const caps = {
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  lineHeight: 1,
  textTransform: "uppercase",
} as const;

export const Header = styled("div")({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 16,
});

export const Eyebrow = styled("p")({
  ...caps,
  letterSpacing: "0.2em",
  color: colors.teal,
});

export const Title = styled("h2")(({ theme }) => ({
  paddingTop: 10,
  fontFamily: fonts.heading,
  fontSize: "1.5rem",
  lineHeight: 1.05,
  color: colors.ink,
  [theme.breakpoints.up("sm")]: { fontSize: "1.875rem" },
}));

/** The ✕: a 32px target, pulled into the card's padding so the mark sits where the design has it. */
export const CloseButton = styled(IconButton)({
  width: 32,
  height: 32,
  margin: "-4px -6px 0 0",
  fontSize: "1.125rem",
  fontWeight: 500,
  color: colors.muted,
});

/** A small caption above a control or a group. */
export const Caps = styled("label")({
  ...caps,
  letterSpacing: "0.16em",
  color: colors.muted,
});

/** A caption over its control, 8px apart. */
export const Group = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
});

/** What a field is for, or a warning: quiet text under or between the blocks. */
export const Note = styled("p")({
  fontSize: "0.8125rem",
  lineHeight: 1.5,
  color: colors.muted,
});

/** A text box or drop-down 46px tall; a multi-line one starts at the same height and grows. */
export const Field = styled(TextField)({
  "& .MuiInputBase-input": {
    height: 46,
    boxSizing: "border-box",
    padding: "0 14px",
    fontSize: "0.9375rem",
    fontWeight: 500,
    color: colors.ink,
  },
  "& .MuiInputBase-input::placeholder": {
    color: colors.placeholder,
    opacity: 1,
    fontWeight: 400,
  },
  "& .MuiInputBase-multiline": { padding: "11px 16px" },
  "& textarea.MuiInputBase-input": { height: "auto", padding: 0, lineHeight: "24px" },
});

/** The row of buttons at the foot of a dialog. */
export const Actions = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: 10,
  paddingTop: 4,
});
