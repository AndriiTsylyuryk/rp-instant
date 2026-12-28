import { Button, IconButton } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

export const Stepper = styled("ol")({
  display: "flex",
  alignItems: "center",
  gap: 12,
  margin: "0 0 28px",
  padding: 0,
  listStyle: "none",
  "& + h1": { margin: "0 0 28px" },
  "& li, & li > button": { display: "flex", alignItems: "center", gap: 8 },
  "& li": { color: colors.muted, fontSize: "0.875rem", fontWeight: 500 },
  // A finished step takes you back to it.
  "& li > button": {
    padding: 0,
    border: 0,
    background: "none",
    font: "inherit",
    color: "inherit",
    cursor: "pointer",
    "&:focus-visible": { outline: `2px solid ${colors.teal}`, outlineOffset: 4, borderRadius: 6 },
  },
  "& li span": {
    display: "grid",
    placeItems: "center",
    width: 24,
    height: 24,
    borderRadius: 12,
    border: `1px solid ${colors.borderStrong}`,
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  // A line before every step but the first.
  "& li + li::before": { content: '""', width: 40, height: 1, marginRight: 4, backgroundColor: colors.border },
  "& li[data-state]": { color: colors.teal, fontWeight: 700 },
  "& li[data-state] span": { borderColor: colors.teal, fontWeight: 700 },
  "& li[data-state='current'] span": { borderWidth: 2 },
  "& li[data-state='done']": { color: colors.ink, fontWeight: 600 },
  "& li[data-state='done'] span": { backgroundColor: colors.teal, color: colors.white },
});

/** The white card of a wizard step. */
export const Card = styled("form")(({ theme }) => ({
  display: "grid",
  gap: 20,
  maxWidth: 638,
  padding: 20,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "1fr 1fr",
    columnGap: 18,
    padding: 32,
    "& > *": { gridColumn: "1 / -1" },
    "& > [data-half]": { gridColumn: "auto" },
  },
}));

/** A field: mono caption above the control. */
export const Caption = styled("label")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  lineHeight: 1,
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: colors.muted,
  "& .MuiInputBase-root": {
    fontFamily: fonts.body,
    fontSize: "1rem",
    letterSpacing: "normal",
    textTransform: "none",
    color: colors.ink,
  },
  "& input": { height: 46, padding: "0 16px", boxSizing: "border-box" },
});

/** The segmented "At a set time / Manually" switch. */
export const Segments = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  lineHeight: 1,
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: colors.muted,
  "& .MuiToggleButtonGroup-root": {
    height: 46,
    padding: 4,
    gap: 4,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  "& .MuiToggleButton-root": {
    flex: 1,
    border: 0,
    borderRadius: "7px !important",
    color: colors.inkSoft,
    fontFamily: fonts.body,
    fontSize: "0.875rem",
    fontWeight: 500,
    letterSpacing: "normal",
    textTransform: "none",
  },
  "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": {
    backgroundColor: colors.ink,
    color: colors.white,
    fontWeight: 600,
  },
});

export const Hint = styled("p")({
  margin: 0,
  fontSize: "0.8125rem",
  lineHeight: 1.5,
  color: colors.muted,
  "&::before": { content: '"◆ "' },
});

export const Actions = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: 10,
  paddingTop: 8,
});

/**
 * "Delete game": plain red text at the left of the footer, under the buttons on a phone. The
 * padding makes the target taller, the negative margin keeps the text in line with the fields.
 */
export const DeleteButton = styled(Button)(({ theme }) => ({
  order: 1,
  flexBasis: "calc(100% + 16px)", // the full row, negative margins included
  justifyContent: "flex-start",
  minHeight: 0,
  margin: "0 -8px",
  padding: "8px",
  fontSize: "0.9375rem",
  letterSpacing: "-0.005em",
  [theme.breakpoints.up("sm")]: { order: 0, flexBasis: "auto", marginRight: "auto" },
}));

// ───── step 2: questions ─────

const RING = "0 0 0 1px rgba(8, 34, 39, 0.06)";

/** The stepper on the left, the page's main button on the right. */
export const StepRow = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  marginBottom: 22,
  "& > ol": { margin: 0 },
});

export const Heading = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: 8,
  marginBottom: 22,
  "& h1": { marginTop: 12 },
  "& > p": { fontSize: "0.875rem", fontWeight: 500, color: colors.muted },
});

export const Eyebrow = styled("p")({
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: colors.teal,
});

export const Workspace = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 14,
  alignItems: "start",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "340px 1fr", gap: 22 },
}));

export const Tools = styled("div")({ display: "grid", gap: 14 });

/** The promos above the questions, in the right column. */
export const Lists = styled("div")({ display: "grid", gap: 14, minWidth: 0 });

/** One way to add questions: a title, a line about it and its button. */
export const ToolCard = styled("section")({
  display: "flex",
  flexDirection: "column",
  gap: 14,
  padding: 22,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: RING,
  "& h2": {
    fontFamily: fonts.body,
    fontSize: "1.0625rem",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "normal",
  },
  "& p": { marginTop: 6, fontSize: "0.875rem", lineHeight: 1.45, color: colors.muted },
  "& img": { width: 16, height: 16 },
});

/** "Draft with AI": teal to violet. */
export const AiGradient = {
  backgroundImage: `linear-gradient(to right, #085259, ${colors.teal} 45%, ${colors.violet})`,
};

export const Panel = styled("section")({
  overflow: "hidden",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: RING,
});

export const PanelHead = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  padding: "16px 22px",
  borderBottom: `1px solid ${colors.line}`,
  "& h2": { fontFamily: fonts.body, fontSize: "1rem", fontWeight: 700, letterSpacing: "normal" },
  "& h2 > span": { fontWeight: 400, color: colors.muted },
  "& > p": { fontSize: "0.8125rem", color: colors.muted },
});

/** What a list holds and its button, together on the right of its head. */
export const PanelTools = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "4px 14px",
  "& > p": { fontSize: "0.8125rem", color: colors.muted },
});

export const Rows = styled("ol")({
  display: "grid",
  gap: 6,
  margin: 0,
  padding: 12,
  listStyle: "none",
});

export const Row = styled("li")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "20px 1fr",
  columnGap: 14,
  rowGap: 8,
  alignItems: "center",
  padding: "10px 14px",
  borderRadius: 10,
  backgroundColor: colors.surface,
  "& > span:first-of-type": { fontFamily: fonts.mono, fontSize: "0.8125rem", fontWeight: 500, color: colors.teal },
  "& > p": { minWidth: 0, fontSize: "0.9375rem", fontWeight: 500, overflowWrap: "anywhere" },
  "&[data-empty]": { backgroundColor: "transparent", border: `1px dashed ${colors.border}` },
  "&[data-empty] > span:first-of-type, &[data-empty] > p": { color: colors.muted, fontWeight: 400 },
  // A promo has its badge where a question has its number.
  "&[data-promo]": { gridTemplateColumns: "auto 1fr" },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "20px 1fr auto",
    "&[data-promo]": { gridTemplateColumns: "auto 1fr auto" },
    minHeight: 44,
    padding: "0 14px",
    "& > p": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  },
}));

/** Tag or bank button, pencil and remove of a row: under the text on a phone, in line on a desktop. */
export const RowTools = styled("div")(({ theme }) => ({
  gridColumn: 2,
  display: "flex",
  alignItems: "center",
  gap: 8, // the buttons below have padding: the marks look 14px apart
  [theme.breakpoints.up("md")]: { gridColumn: "auto" },
}));

export const Tag = styled("span")({
  display: "inline-grid",
  placeItems: "center",
  minWidth: 44,
  height: 22,
  padding: "0 8px",
  borderRadius: 999,
  backgroundColor: colors.white,
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  fontWeight: 500,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: colors.muted,
});

export const PanelNote = styled("p")({
  margin: 0,
  padding: "12px 22px 16px",
  borderTop: `1px solid ${colors.line}`,
  fontSize: "0.8125rem",
  lineHeight: 1.5,
  color: colors.muted,
  "&::before": { content: '"◆ "' },
});

/** "+ Save to bank": teal text; the padding is the touch target, the margin takes it back. */
export const BankButton = styled(Button)({
  minWidth: 0,
  minHeight: 0,
  margin: "0 -6px",
  padding: "4px 6px",
  borderRadius: 999,
  color: colors.teal,
  fontSize: "0.8125rem",
  fontWeight: 600,
  letterSpacing: "normal",
  lineHeight: 1.2,
});

/** The pencil: a 28px target around a 16px icon. */
export const EditButton = styled(IconButton)({
  width: 28,
  height: 28,
  padding: 0,
  marginRight: -8,
  color: colors.teal,
});

export const RemoveButton = styled(IconButton)({
  width: 28,
  height: 28,
  marginRight: -8, // the target reaches into the row's padding: the ✕ sits where the design has it
  color: colors.faint,
  fontSize: "0.875rem",
});

