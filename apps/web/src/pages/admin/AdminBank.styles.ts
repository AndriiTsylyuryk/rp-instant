import { Button, OutlinedInput, Pagination } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

const focusRing = { outline: `2px solid ${colors.teal}`, outlineOffset: 2 };

/** The small mono caps of the design: the eyebrow and the column heads. */
const monoCaps = {
  fontFamily: fonts.mono,
  fontWeight: 500,
  textTransform: "uppercase" as const,
};

/** Text that only a screen reader gets. */
export const Hidden = styled("span")({
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
});

/** The page is a column of blocks 22px apart. */
export const Page = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 22,
});

/** Title and the button; they sit on one baseline when there is room. */
export const Head = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: 16,
});

export const Heading = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
});

/** "20 SAVED"; keeps its height while the count loads. */
export const Eyebrow = styled("p")({
  ...monoCaps,
  minHeight: 11,
  fontSize: "0.6875rem",
  lineHeight: "11px",
  letterSpacing: "0.2em",
  color: colors.teal,
});

export const Title = styled("h1")(({ theme }) => ({
  [theme.breakpoints.up("md")]: { fontSize: "2.5rem" },
}));

export const Buttons = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
});

export const WriteButton = styled(Button)({ gap: 6 });

/** The gradient runs on into violet, the colour of AI in the design. */
export const AiButton = styled(Button)({
  gap: 6,
  backgroundImage: `linear-gradient(to right, ${colors.tealDark}, ${colors.teal} 45%, ${colors.violet})`,
});

/* The card: filters and search on top, the table, then the count and the pager. */

export const Card = styled("section")({
  overflow: "hidden",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  // Focused by code after a removal, so the keyboard stays in the card.
  "&:focus": { outline: "none" },
});

/** Loading and empty text. */
export const Note = styled("p")({
  padding: "20px 24px",
  fontSize: "0.875rem",
  color: colors.muted,
});

export const Toolbar = styled("form")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 12,
  padding: "14px 18px",
  borderBottom: `1px solid ${colors.line}`,
  [theme.breakpoints.up("sm")]: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
  },
}));

export const Filters = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  gap: 6,
});

/** A topic chip; the chosen one is mint with a check. */
export const Filter = styled("button")({
  height: 32,
  padding: "0 12px",
  border: `1px solid ${colors.border}`,
  borderRadius: 999,
  color: colors.inkSoft,
  fontSize: "0.8125rem",
  lineHeight: "13px",
  fontWeight: 500,
  textTransform: "capitalize",
  "&:hover": { borderColor: colors.borderStrong },
  "&[aria-pressed='true']": {
    borderColor: colors.tealBorder,
    backgroundColor: colors.tealTint,
    color: colors.teal,
    fontWeight: 600,
  },
  "&:focus-visible": focusRing,
});

export const Search = styled(OutlinedInput)(({ theme }) => ({
  width: "100%",
  height: 46,
  fontSize: "1rem",
  "& input": { height: "100%", padding: "0 16px" },
  [theme.breakpoints.up("sm")]: { width: 280 },
}));

/*
 * One table, two layouts. Below a tablet a row is a small card: the question, then a line with
 * the topic, the figures and the actions; the column heads are gone, so each figure names itself
 * (`Label`). From a tablet up it is the design's table: fixed columns, rows 60px high.
 */
export const Table = styled("table")(({ theme }) => ({
  display: "block",
  width: "100%",
  "& thead": { display: "none" },
  "& tbody": { display: "block" },
  "& tr": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "10px 14px",
    padding: "14px 18px",
  },
  "& tbody tr + tr": { borderTop: `1px solid ${colors.line}` },
  "& td": { display: "block", minWidth: 0 },
  "& td:first-of-type": { flex: "0 0 100%" },
  "& td:last-of-type": { marginLeft: "auto" },
  "& td:nth-of-type(3)": {
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 500,
    color: colors.ink,
  },
  "& td:nth-of-type(4)": {
    fontSize: "0.875rem",
    lineHeight: "14px",
    color: colors.inkSoft,
  },
  [theme.breakpoints.up("md")]: {
    display: "table",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    "& thead": { display: "table-header-group", backgroundColor: colors.surface },
    "& tbody": { display: "table-row-group" },
    "& tr": { display: "table-row", padding: 0 },
    "& tbody tr:first-of-type": { borderTop: `1px solid ${colors.line}` },
    "& th, & td": { display: "table-cell", padding: "0 6px", verticalAlign: "middle" },
    "& th": {
      ...monoCaps,
      padding: "12px 6px",
      fontSize: "0.6875rem",
      lineHeight: "11px",
      letterSpacing: "0.16em",
      color: colors.muted,
      textAlign: "left",
    },
    "& td": { height: 60 },
    "& th:first-of-type, & td:first-of-type": { paddingLeft: 26 },
    "& th:last-of-type, & td:last-of-type": { paddingRight: 26 },
    // Widths of the design's columns, gaps included; the question takes the rest.
    "& th:nth-of-type(2)": { width: 132 },
    "& th:nth-of-type(3)": { width: 102 },
    "& th:nth-of-type(4)": { width: 122 },
    "& th:nth-of-type(5)": { width: 162 },
    "& th:nth-of-type(3), & td:nth-of-type(3)": { textAlign: "right" },
  },
}));

export const Question = styled("p")({
  fontSize: "0.9375rem",
  lineHeight: "18px",
  fontWeight: 600,
  color: colors.ink,
  overflowWrap: "anywhere",
});

export const Answer = styled("p")({
  marginTop: 6,
  fontSize: "0.8125rem",
  lineHeight: "16px",
  color: colors.green,
  overflowWrap: "anywhere",
});

export const TopicPill = styled("span")({
  display: "inline-flex",
  alignItems: "center",
  height: 24,
  padding: "0 10px",
  borderRadius: 999,
  backgroundColor: colors.surface,
  color: colors.inkSoft,
  fontSize: "0.75rem",
  lineHeight: "12px",
  fontWeight: 500,
  textTransform: "capitalize",
});

/** Names a figure on a phone; from a tablet up the column head does it. */
export const Label = styled("span")(({ theme }) => ({
  marginRight: 4,
  color: colors.muted,
  fontWeight: 400,
  [theme.breakpoints.up("md")]: { display: "none" },
}));

export const Actions = styled("div")({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: 18,
});

/** The padding makes the target taller; the negative margin keeps the layout as in the design. */
export const EditButton = styled("button")({
  display: "flex",
  margin: "-14px -9px",
  padding: "14px 9px",
  borderRadius: 8,
  "&:focus-visible": focusRing,
});

export const RemoveButton = styled("button")({
  margin: "-15px -9px",
  padding: "15px 9px",
  borderRadius: 8,
  color: colors.red,
  fontSize: "0.875rem",
  lineHeight: "14px",
  fontWeight: 600,
  "&:hover": { textDecoration: "underline" },
  "&:focus-visible": focusRing,
});

/** The count on the left, the pager on the right; the pager drops below on a phone. */
export const Foot = styled("footer")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  padding: "14px 18px",
  borderTop: `1px solid ${colors.line}`,
  "& p": { fontSize: "0.8125rem", lineHeight: 1.4, color: colors.muted },
  [theme.breakpoints.up("md")]: {
    padding: "14px 26px",
    "& p": { lineHeight: "13px" },
  },
}));

/** The pages look like the topic chips. */
export const Pager = styled(Pagination)({
  "& .MuiPaginationItem-root": {
    minWidth: 32,
    height: 32,
    borderRadius: 999,
    borderColor: colors.border,
    color: colors.inkSoft,
    fontSize: "0.8125rem",
    fontWeight: 500,
  },
  "& .MuiPaginationItem-root.Mui-selected": {
    borderColor: colors.tealBorder,
    backgroundColor: colors.tealTint,
    color: colors.teal,
    fontWeight: 600,
  },
  "& .MuiPaginationItem-root.Mui-selected:hover": { backgroundColor: colors.tealTint },
});
