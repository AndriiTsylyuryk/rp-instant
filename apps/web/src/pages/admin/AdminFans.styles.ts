import { ToggleButtonGroup } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { colors, fonts } from "../../theme/theme";

// The card, its toolbar, the count and the pager are the Question bank's, as in the design.
export {
  Card,
  Eyebrow,
  Foot,
  Heading,
  Label,
  Note,
  Page,
  Pager,
  Search,
  Title,
  Toolbar,
} from "./AdminBank.styles";

export const focusRing = { outline: `2px solid ${colors.teal}`, outlineOffset: 2 };

/** Everyone / Regulars / Played last game: a white pill, the chosen one filled with ink. */
export const Segments = styled(ToggleButtonGroup)({
  flexWrap: "wrap",
  gap: 4,
  padding: 4,
  borderRadius: 10,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  "& .MuiToggleButton-root": {
    height: 32,
    margin: 0,
    padding: "0 14px",
    border: 0,
    borderRadius: 7,
    color: colors.inkSoft,
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 500,
    textTransform: "none",
    "&.Mui-selected, &.Mui-selected:hover": {
      backgroundColor: colors.ink,
      color: colors.white,
      fontWeight: 600,
    },
  },
});

/** The fan's nickname: a real link, so the keyboard gets to the fan; the row click is for the mouse. */
export const Name = styled(Link)({
  borderRadius: 4,
  "&:focus-visible": focusRing,
});

/** A column head that sorts; it takes the look of the head it sits in. */
export const SortButton = styled("button")({
  // Taller to hit, the same in the layout.
  margin: "-7px 0",
  padding: "7px 0",
  font: "inherit",
  letterSpacing: "inherit",
  textTransform: "inherit",
  color: "inherit",
  "&:hover": { color: colors.ink },
  "&:focus-visible": { ...focusRing, borderRadius: 4 },
});

/*
 * One table, two layouts. Below a tablet a row is a small card: the nickname and the points,
 * then the other figures, each naming itself (`Label`); the head is only a row of sort buttons.
 * From a tablet up it is the design's table: fixed columns, rows 50px high.
 */
export const Table = styled("table")(({ theme }) => ({
  display: "block",
  width: "100%",
  "& thead": { display: "block", backgroundColor: colors.surface },
  "& thead tr": { display: "flex", flexWrap: "wrap", gap: "10px 18px", padding: "14px 18px" },
  "& thead th:nth-of-type(-n+2)": { display: "none" },
  "& th": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: "11px",
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    textAlign: "left",
    whiteSpace: "nowrap",
    color: colors.muted,
  },
  "& tbody": { display: "block" },
  "& tbody tr": {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "8px 14px",
    padding: "14px 18px",
    borderTop: `1px solid ${colors.line}`,
    cursor: "pointer",
    "&:hover": { backgroundColor: colors.surface },
  },
  "& td": {
    minWidth: 0,
    fontSize: "0.875rem",
    lineHeight: "14px",
    color: colors.inkSoft,
  },
  "& td:nth-of-type(1)": { display: "none" },
  "& td:nth-of-type(2)": {
    gridColumn: 1,
    gridRow: 1,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 600,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& td:nth-of-type(5)": { fontWeight: 500, color: colors.ink },
  "& td:nth-of-type(6)": {
    gridColumn: 2,
    gridRow: 1,
    textAlign: "right",
    fontFamily: fonts.heading,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 700,
    color: colors.ink,
  },
  "& td:nth-of-type(7)": { fontWeight: 500 },
  [theme.breakpoints.up("md")]: {
    display: "table",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    "& thead": { display: "table-header-group" },
    "& thead tr": { display: "table-row", padding: 0 },
    "& thead th:nth-of-type(-n+2)": { display: "table-cell" },
    "& tbody": { display: "table-row-group" },
    "& tbody tr": { display: "table-row", padding: 0 },
    "& th, & td": { display: "table-cell", padding: "0 6px", verticalAlign: "middle" },
    "& th": { padding: "12px 6px" },
    "& td": { height: 50 },
    "& td:nth-of-type(1)": {
      display: "table-cell",
      fontFamily: fonts.mono,
      fontSize: "0.8125rem",
      lineHeight: "13px",
      fontWeight: 500,
      color: colors.muted,
    },
    "& th:first-of-type, & td:first-of-type": { paddingLeft: 26 },
    "& th:last-of-type, & td:last-of-type": { paddingRight: 26 },
    // The design's columns, gaps included; the nickname takes the rest.
    "& th:nth-of-type(1)": { width: 76 },
    "& th:nth-of-type(3), & th:nth-of-type(4)": { width: 142 },
    "& th:nth-of-type(5)": { width: 92 },
    "& th:nth-of-type(6)": { width: 152 },
    "& th:nth-of-type(7)": { width: 142 },
    "& th:nth-of-type(n+5), & td:nth-of-type(n+5)": { textAlign: "right" },
  },
}));
