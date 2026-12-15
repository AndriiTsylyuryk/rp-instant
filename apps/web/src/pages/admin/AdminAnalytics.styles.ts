import { Popover, Tabs } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import chevron from "../../assets/icons/chevron-down-muted.svg";
import { colors, fonts } from "../../theme/theme";
import { Card as BankCard, Label as BankLabel, Page } from "./AdminBank.styles";
import { focusRing } from "./AdminFans.styles";

// The head, the card, the count and the pager are the Question bank's, as in the design.
export {
  Card,
  Eyebrow,
  Foot,
  Head,
  Heading,
  Note,
  Pager,
  Title,
} from "./AdminBank.styles";

const RING = "0 0 0 1px rgba(8, 34, 39, 0.06)";

/** The name of a figure on a phone, over the figure (three of them share a row); the table's header says it from a tablet. */
export const Label = styled(BankLabel)(({ theme }) => ({
  display: "block",
  marginBottom: 5,
  fontSize: "0.75rem",
  lineHeight: "12px",
  [theme.breakpoints.up("md")]: { display: "none" },
}));

/** Head, then the card 24px below. */
export const AnalyticsPage = styled(Page)({ gap: 24 });

/** The period and the tabs; they sit on the title's baseline when there is room. */
export const Filters = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
  maxWidth: "100%",
});

/** "10 Oct – 21 Nov 2026": opens the dates. */
export const RangeButton = styled("button")({
  display: "flex",
  alignItems: "center",
  gap: 8,
  height: 42,
  padding: "0 14px 0 16px",
  border: `1px solid ${colors.border}`,
  borderRadius: 999,
  backgroundColor: colors.white,
  color: colors.ink,
  fontSize: "0.875rem",
  lineHeight: "14px",
  fontWeight: 500,
  whiteSpace: "nowrap",
  "&:hover": { borderColor: colors.borderStrong },
  "&:focus-visible": focusRing,
});

export const RangePanel = styled(Popover)({
  "& .MuiPopover-paper": {
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    boxShadow: `${RING}, 0 12px 32px -12px rgba(8, 34, 39, 0.25)`,
  },
});

export const RangeFields = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 16,
});

export const Presets = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  gap: 6,
});

/** By game / By date / By question / By people: a white pill, the chosen one mint. */
export const PillTabs = styled(Tabs)({
  minHeight: 0,
  maxWidth: "100%",
  padding: 4,
  borderRadius: 999,
  backgroundColor: colors.white,
  boxShadow: RING,
  "& .MuiTabs-indicator": { display: "none" },
  "& [role=tablist]": { gap: 6 },
  "& .MuiTab-root": {
    minWidth: 0,
    minHeight: 34,
    height: 34,
    padding: "0 16px",
    borderRadius: 999,
    color: colors.inkSoft,
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 500,
    letterSpacing: 0,
    textTransform: "none",
    "&.Mui-selected": {
      backgroundColor: colors.tealTint,
      color: colors.teal,
      fontWeight: 600,
    },
  },
});

/*
 * One table, two layouts. Below a tablet a row is a small card: the game and the players, then
 * the date, the sign-ups and the average, each naming itself (`Label`). From a tablet up it is
 * the design's table: fixed columns, rows 60px high, the totals as the last row.
 */
export const Table = styled("table")(({ theme }) => ({
  display: "block",
  width: "100%",
  "& thead": { display: "none" },
  "& tbody, & tfoot": { display: "block" },
  "& tr": {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "8px 14px",
    padding: "14px 18px",
    borderTop: `1px solid ${colors.line}`,
  },
  "& tfoot tr": { backgroundColor: colors.surfaceSoft, borderTopColor: colors.border },
  "& td": {
    minWidth: 0,
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 500,
    color: colors.ink,
  },
  // The totals row has no date.
  "& td:empty": { display: "none" },
  "& td:nth-of-type(1)": {
    gridColumn: "1 / 3",
    gridRow: 1,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 600,
    overflowWrap: "anywhere",
  },
  "& td:nth-of-type(2)": { gridColumn: "1 / -1", gridRow: 2, fontWeight: 400, color: colors.inkSoft },
  "& td:nth-of-type(3)": {
    gridColumn: 3,
    gridRow: 1,
    textAlign: "right",
    fontFamily: fonts.heading,
    fontSize: "1rem",
    lineHeight: "18px",
    fontWeight: 700,
    // No header row on a phone, so the number names itself.
    "&::after": {
      content: '" played"',
      fontFamily: fonts.body,
      fontSize: "0.75rem",
      fontWeight: 400,
      color: colors.muted,
    },
  },
  "& td:nth-of-type(6)": { color: colors.inkSoft },
  "& tfoot td:nth-of-type(1), & tfoot td:nth-of-type(4), & tfoot td:nth-of-type(5)": { fontWeight: 700 },
  "& tfoot td:nth-of-type(3)": { fontWeight: 800 },
  "& tfoot td:nth-of-type(6)": { fontWeight: 600 },
  [theme.breakpoints.up("md")]: {
    display: "table",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    "& thead": { display: "table-header-group", backgroundColor: colors.surface },
    "& tbody": { display: "table-row-group" },
    "& tfoot": { display: "table-footer-group" },
    "& tr": { display: "table-row", padding: 0 },
    "& thead tr": { borderTop: 0 },
    "& th, & td, & td:empty": { display: "table-cell", padding: "0 6px", verticalAlign: "middle" },
    "& th": {
      padding: "14px 6px",
      fontFamily: fonts.mono,
      fontSize: "0.6875rem",
      fontWeight: 500,
      lineHeight: "11px",
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      textAlign: "left",
      color: colors.muted,
    },
    "& td": { height: 60 },
    "& th:first-of-type, & td:first-of-type": { paddingLeft: 26 },
    "& th:last-of-type, & td:last-of-type": { paddingRight: 26 },
    // The design's columns, gaps included; the game takes the rest.
    "& th:nth-of-type(2)": { width: 152 },
    "& th:nth-of-type(3), & th:nth-of-type(4), & th:nth-of-type(5)": { width: 122 },
    "& th:nth-of-type(6)": { width: 142 },
    "& th:nth-of-type(n+3), & td:nth-of-type(n+3)": { textAlign: "right" },
    "& td:nth-of-type(3)::after": { content: "none" },
  },
}));

/** "3 of 4 games" under the total engagement. */
export const Sub = styled("span")({
  display: "block",
  marginTop: 3,
  fontSize: "0.6875rem",
  lineHeight: "12px",
  fontWeight: 500,
  color: colors.muted,
});

/** A game with no head count yet: the way to the page where the manager types it in. */
export const AddLink = styled(Link)({
  display: "block",
  marginTop: 3,
  fontSize: "0.75rem",
  lineHeight: "14px",
  fontWeight: 600,
  color: colors.teal,
  "&:hover": { textDecoration: "underline" },
  "&:focus-visible": focusRing,
});

/** The chart and the three figures: side by side from a desktop, one under the other below. */
export const ByDate = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 16,
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1fr) 300px",
    gap: 22,
    alignItems: "start",
  },
}));

export const Chart = styled(BankCard)(({ theme }) => ({
  padding: "22px 18px",
  [theme.breakpoints.up("md")]: { padding: "26px 30px" },
}));

/** "Players per game" and the months it covers. */
export const ChartHead = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: "6px 16px",
  "& h2": { fontSize: "1rem", lineHeight: "16px", fontWeight: 700, color: colors.ink },
  "& span": {
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    lineHeight: "13px",
    color: colors.muted,
  },
});

/** Many games do not fit: the chart scrolls, and can be scrolled from the keyboard. */
export const ChartScroll = styled("div")({
  marginTop: 28,
  overflowX: "auto",
  "&:focus-visible": focusRing,
});

/*
 * One column a game: the players over a bar as tall as its share of the best game's, the date
 * under the line. The line is drawn by the list so it runs through the gaps too.
 */
export const Bars = styled("ol")(({ theme }) => ({
  "--bar-max": "200px",
  position: "relative",
  display: "flex",
  alignItems: "flex-end",
  gap: 12,
  minWidth: "100%",
  width: "max-content",
  padding: "12px 12px 0",
  "&::after": {
    content: '""',
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 25,
    height: 1,
    backgroundColor: colors.border,
  },
  "& li": {
    display: "flex",
    flex: "1 0 56px",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },
  "& strong": {
    fontFamily: fonts.heading,
    fontSize: "1rem",
    lineHeight: "16px",
    fontWeight: 700,
    color: colors.ink,
  },
  "& li > span": {
    width: "100%",
    height: "calc(var(--share) * var(--bar-max))",
    borderRadius: "8px 8px 0 0",
    backgroundColor: colors.tealBorder,
  },
  "& li[data-latest] > span": { backgroundColor: colors.tealBar },
  "& time": {
    paddingTop: 2, // the 10px gap above plus this: 12px under the bars
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    lineHeight: "13px",
    color: colors.muted,
    whiteSpace: "nowrap",
  },
  [theme.breakpoints.up("md")]: {
    "--bar-max": "320px",
    gap: 36,
    paddingTop: 34,
  },
}));

export const Figures = styled("dl")(({ theme }) => ({
  display: "grid",
  gap: 16,
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "1fr" },
}));

/** On By question the dates give way to the game to look at: a native select, drawn as the pill. */
export const GamePicker = styled("select")({
  height: 42,
  maxWidth: "100%",
  padding: "0 38px 0 16px",
  border: `1px solid ${colors.border}`,
  borderRadius: 999,
  appearance: "none",
  backgroundColor: colors.white,
  backgroundImage: `url("${chevron}")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 14px center",
  backgroundSize: 16,
  color: colors.ink,
  fontSize: "0.875rem",
  lineHeight: "14px",
  fontWeight: 500,
  cursor: "pointer",
  "&:hover": { borderColor: colors.borderStrong },
  "&:focus-visible": focusRing,
});

/** The hardest and the easiest question, side by side from a tablet. */
export const Extremes = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 16,
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
}));

/** A percentage and the question behind it; the hardest one is dark (`data-dark`). */
export const Extreme = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: 26,
  padding: "24px 28px",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: RING,
  "& > strong": {
    flexShrink: 0,
    fontFamily: fonts.heading,
    fontSize: "2.75rem",
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: "-0.03em",
    color: colors.teal,
    [theme.breakpoints.up("lg")]: { fontSize: "4rem", lineHeight: "57.6px" },
  },
  "& > div": { display: "flex", flexDirection: "column", gap: 10, minWidth: 0 },
  "& span": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: "11px",
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: colors.teal,
  },
  "& p": { fontSize: "1.125rem", lineHeight: "22.5px", fontWeight: 700, color: colors.ink },
  "& small": { fontSize: "0.8125rem", lineHeight: "13px", color: colors.muted },
  "&[data-dark]": {
    backgroundColor: colors.ink,
    "& > strong, & span": { color: colors.lime },
    "& p": { color: colors.white },
    "& small": { color: colors.mutedOnInk },
  },
}));

/** "Right answers · vs FC Viljandi" and how many played. */
export const AnswersHead = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "4px 16px",
  padding: "18px 24px",
  borderBottom: `1px solid ${colors.line}`,
  "& h2": { fontSize: "1rem", lineHeight: "16px", fontWeight: 700, color: colors.ink },
  "& span": {
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    lineHeight: "13px",
    color: colors.muted,
  },
});

/*
 * One row a question: its number, the text, a bar of how many got it right and the share. On a
 * phone the text takes a line of its own over the bar.
 */
export const Answers = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: 16,
  padding: "16px 24px 18px",
  "& li": {
    display: "grid",
    gridTemplateColumns: "28px minmax(0, 1fr) 44px",
    alignItems: "center",
    gap: "8px 14px",
  },
  "& li > span": {
    gridColumn: 1,
    fontFamily: fonts.mono,
    fontSize: "0.75rem",
    fontWeight: 500,
    lineHeight: "12px",
    color: colors.muted,
  },
  "& li > p": {
    gridColumn: "2 / 4",
    fontSize: "0.875rem",
    lineHeight: "18px",
    fontWeight: 500,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& li > div": {
    gridColumn: 2,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.line,
    overflow: "hidden",
    "& > i": { display: "block", height: "100%", borderRadius: 999, backgroundColor: colors.tealBar },
  },
  "& li > strong": {
    gridColumn: 3,
    textAlign: "right",
    fontFamily: fonts.mono,
    fontSize: "0.8125rem",
    fontWeight: 500,
    lineHeight: "13px",
    color: colors.ink,
  },
  [theme.breakpoints.up("md")]: {
    gap: 12,
    "& li": { gridTemplateColumns: "28px minmax(0, 1fr) 360px 44px" },
    "& li > p": {
      gridColumn: 2,
      lineHeight: "14px",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    "& li > div": { gridColumn: 3 },
    "& li > strong": { gridColumn: 4 },
  },
}));

export const Hint = styled("p")({
  fontSize: "0.8125rem",
  lineHeight: "19.5px",
  color: colors.muted,
});

/** Played, signed up, came back: three across on a wide screen, where the longest name fits on a line. */
export const Totals = styled(Figures)(({ theme }) => ({
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "1fr" },
  [theme.breakpoints.up("lg")]: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
}));

/** The note under the figures, and the way on to the fans it counts. */
export const NoteRow = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px 16px",
});

export const FansLink = styled(Link)({
  fontSize: "0.875rem",
  lineHeight: "14px",
  fontWeight: 600,
  color: colors.teal,
  "&:hover": { textDecoration: "underline" },
  "&:focus-visible": focusRing,
});
