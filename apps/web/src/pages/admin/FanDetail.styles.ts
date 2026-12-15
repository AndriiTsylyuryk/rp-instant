import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { colors, fonts } from "../../theme/theme";
import { Page } from "./AdminBank.styles";
import { focusRing } from "./AdminFans.styles";
import { Figure } from "./GameDetail.styles";

export { Card, Eyebrow, Heading, Label, Note, Title } from "./AdminBank.styles";

/** The link, the name, the figures and the table are 24px apart. */
export const FanPage = styled(Page)({ gap: 24 });

/** "← All fans"; taller to hit, the same in the layout. */
export const BackLink = styled(Link)({
  alignSelf: "flex-start",
  margin: "-5px 0",
  padding: "5px 0",
  borderRadius: 4,
  color: colors.teal,
  fontSize: "0.875rem",
  lineHeight: "14px",
  fontWeight: 600,
  "&:hover": { textDecoration: "underline" },
  "&:focus-visible": focusRing,
});

/** Two columns with the odd last figure across both, three in a row from a tablet. */
export const Stats = styled("dl")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "& > :last-child": { gridColumn: "1 / -1" },
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    "& > :last-child": { gridColumn: "auto" },
  },
}));

/** The Game page's figure, with this design's rounder corners. */
export const Stat = styled(Figure)({ borderRadius: 16 });

export const CardTitle = styled("h2")(({ theme }) => ({
  padding: "18px",
  borderBottom: `1px solid ${colors.line}`,
  fontFamily: fonts.body,
  fontSize: "1rem",
  fontWeight: 700,
  lineHeight: "16px",
  letterSpacing: 0,
  color: colors.ink,
  [theme.breakpoints.up("md")]: { padding: "18px 26px" },
}));

/*
 * One table, two layouts. Below a tablet a row is a small card: the game and the points, then
 * the date, the right answers and the finish, each naming itself (`Label`). From a tablet up it
 * is the design's table: fixed columns, rows 54px high.
 */
export const Table = styled("table")(({ theme }) => ({
  display: "block",
  width: "100%",
  "& thead": { display: "none" },
  "& th": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: "11px",
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    textAlign: "left",
    color: colors.muted,
  },
  "& tbody": { display: "block" },
  "& tbody tr": {
    display: "grid",
    // The date and the right answers take what they need, the points and the finish the rest.
    gridTemplateColumns: "max-content max-content minmax(0, 1fr)",
    gap: "8px 16px",
    padding: "14px 18px",
    borderTop: `1px solid ${colors.line}`,
  },
  "& tbody tr:first-of-type": { borderTop: 0 },
  "& td": {
    minWidth: 0,
    fontSize: "0.875rem",
    lineHeight: "14px",
    color: colors.inkSoft,
  },
  "& td:nth-of-type(1)": {
    gridColumn: "1 / 3",
    gridRow: 1,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 600,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& td:nth-of-type(3)": { fontWeight: 500, color: colors.ink },
  "& td:nth-of-type(4)": {
    gridColumn: 3,
    gridRow: 1,
    textAlign: "right",
    fontFamily: fonts.heading,
    fontSize: "0.9375rem",
    lineHeight: "18px",
    fontWeight: 700,
    color: colors.ink,
  },
  "& td:nth-of-type(5)": { fontWeight: 500, textAlign: "right" },
  [theme.breakpoints.up("md")]: {
    display: "table",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    "& thead": { display: "table-header-group", backgroundColor: colors.surface },
    "& tbody": { display: "table-row-group" },
    "& tbody tr": { display: "table-row", padding: 0 },
    "& tbody tr:first-of-type": { borderTop: `1px solid ${colors.line}` },
    "& th, & td": { display: "table-cell", padding: "0 6px", verticalAlign: "middle" },
    "& th": { padding: "12px 6px" },
    "& td": { height: 54 },
    "& th:first-of-type, & td:first-of-type": { paddingLeft: 26 },
    "& th:last-of-type, & td:last-of-type": { paddingRight: 26 },
    // The design's columns, gaps included; the game takes the rest.
    "& th:nth-of-type(2)": { width: 192 },
    "& th:nth-of-type(3), & th:nth-of-type(4)": { width: 132 },
    "& th:nth-of-type(5)": { width: 152 },
    "& th:nth-of-type(n+3), & td:nth-of-type(n+3)": { textAlign: "right" },
  },
}));
