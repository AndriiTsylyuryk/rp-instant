import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { colors, fonts } from "../../theme/theme";

const focusRing = { outline: `2px solid ${colors.teal}`, outlineOffset: 2 };

/** The small mono caps of the design: "HOW IT WORKS", "GAME PIN", the date block. */
const monoCaps = {
  fontFamily: fonts.mono,
  fontWeight: 500,
  textTransform: "uppercase" as const,
};

/** The page is a column of blocks 24px apart. */
export const Page = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 24,
});

/** Greeting and the create button; from a tablet up they sit on one baseline. */
export const Head = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: 16,
});

export const Title = styled("h1")(({ theme }) => ({
  [theme.breakpoints.up("md")]: { paddingTop: 12, fontSize: "2.5rem" },
}));

export const CreateButton = styled(Button)({ gap: 6 }) as typeof Button;

/* How it works */

export const Steps = styled("section")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
});

export const StepsHead = styled("div")({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  "& h2": {
    ...monoCaps,
    fontSize: "0.6875rem",
    lineHeight: "11px",
    letterSpacing: "0.2em",
    color: colors.teal,
  },
});

/** The padding makes the target taller; the negative margin keeps the row as high as the design. */
export const StepsToggle = styled("button")({
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  margin: "-6px 0",
  padding: "6px 0",
  color: colors.teal,
  fontSize: "0.8125rem",
  lineHeight: "14px",
  fontWeight: 600,
  "&:focus-visible": focusRing,
});

export const StepList = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: 16,
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    columnGap: 32,
  },
  "& li": { display: "flex", gap: 12 },
  "& b": {
    ...monoCaps,
    flexShrink: 0,
    fontSize: "0.6875rem",
    lineHeight: "11px",
    letterSpacing: "0.2em",
    color: colors.teal,
  },
  "& strong": {
    display: "block",
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 600,
    color: colors.ink,
  },
  "& p": {
    marginTop: 5,
    fontSize: "0.8125rem",
    lineHeight: "19px",
    fontWeight: 500,
    color: colors.muted,
  },
}));

/* Cards: Upcoming and Previous */

export const Card = styled("section")({
  overflow: "hidden",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
});

export const CardHead = styled("header")({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  padding: "18px 24px",
  borderBottom: `1px solid ${colors.line}`,
  "& h2": {
    fontFamily: fonts.body,
    fontSize: "1rem",
    lineHeight: "16px",
    fontWeight: 700,
    letterSpacing: 0,
    color: colors.ink,
  },
});

export const List = styled("ul")({
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: 12,
});

/** Loading and empty text. */
export const Note = styled("p")({
  padding: "20px 24px",
  fontSize: "0.875rem",
  color: colors.muted,
});

const link = {
  color: colors.teal,
  fontWeight: 600,
  "&:hover": { textDecoration: "underline" },
  "&:focus-visible": focusRing,
};

/**
 * A link that covers its whole card or row, so a click anywhere opens it; the buttons and links
 * inside the card sit above it (`z-index`). The focus ring is drawn around the card.
 */
const stretched = (radius: number) => ({
  "&::after": { content: '""', position: "absolute" as const, inset: 0, borderRadius: radius },
  "&:focus-visible": { outline: "none" },
  "&:focus-visible::after": focusRing,
});

export const TextLink = styled(Link)({
  ...link,
  padding: "6px 0",
  fontSize: "0.875rem",
  lineHeight: "14px",
});

/** Taller target, same header height. */
export const HeadLink = styled(TextLink)({
  margin: "-6px 0",
  fontSize: "0.8125rem",
  lineHeight: "13px",
});

/* An upcoming game: a grid of date, name, start mode and actions, then the PIN and screen link.
   On a phone everything stacks; the cells are placed by order and `gridColumn`, so an item
   without the share row (a draft) has no empty row. */

/** The game's name: the link behind the whole card. */
export const GameLink = styled(Link)({
  color: "inherit",
  "&:hover": { textDecoration: "underline" },
  ...stretched(12),
});

export const Item = styled("li")(({ theme }) => ({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "56px minmax(0, 1fr)",
  alignItems: "center",
  gap: "12px 14px",
  padding: 9, // plus the border: 10
  border: "1px solid transparent",
  borderRadius: 12,
  backgroundColor: colors.surface,
  "&:hover": { borderColor: colors.borderStrong },
  "&[data-next]": { backgroundColor: colors.tealTint, borderColor: colors.teal },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "56px minmax(0, 1fr) 240px 300px",
    columnGap: 18,
    padding: "9px 15px 13px 9px",
  },
}));

export const DateBlock = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 2,
  height: 56,
  borderRadius: 10,
  backgroundColor: colors.white,
  color: colors.muted,
  "& span": {
    ...monoCaps,
    fontSize: "0.625rem",
    lineHeight: "10px",
    letterSpacing: "0.16em",
  },
  "& strong": {
    fontFamily: fonts.heading,
    fontSize: "1.375rem",
    lineHeight: "22px",
    fontWeight: 800,
    letterSpacing: "-0.03em",
    color: colors.ink,
  },
  "&[data-next]": {
    backgroundColor: colors.teal,
    color: colors.white,
    "& strong": { color: colors.white },
  },
});

export const Game = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 5,
  minWidth: 0,
  "& h3": {
    fontSize: "1rem",
    lineHeight: "18px",
    fontWeight: 600,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& p": {
    fontFamily: fonts.mono,
    fontSize: "0.75rem",
    lineHeight: "12px",
    color: colors.muted,
  },
});

export const Mode = styled("div")(({ theme }) => ({
  gridColumn: "1 / -1",
  display: "flex",
  alignItems: "center",
  gap: 10,
  minWidth: 0,
  "& img": { flexShrink: 0 },
  "& strong": {
    display: "block",
    fontSize: "0.875rem",
    lineHeight: "14px",
    fontWeight: 600,
    color: colors.ink,
  },
  "& span": {
    display: "block",
    marginTop: 6,
    fontSize: "0.75rem",
    lineHeight: "12px",
    fontWeight: 500,
    color: colors.muted,
  },
  [theme.breakpoints.up("lg")]: { gridColumn: "auto" },
}));

export const Actions = styled("div")(({ theme }) => ({
  position: "relative",
  zIndex: 1,
  gridColumn: "1 / -1",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px 16px",
  [theme.breakpoints.up("lg")]: { gridColumn: "auto", justifyContent: "flex-end" },
}));

/** The pill buttons: the next game's is the gradient one, the others are white. */
export const ActionButton = styled(Button)(({ theme }) => ({
  minHeight: 44,
  padding: "0 20px",
  borderRadius: 999,
  gap: 2,
  fontSize: "0.9375rem",
  letterSpacing: 0,
  whiteSpace: "nowrap",
  [theme.breakpoints.up("lg")]: { minHeight: 42 },
})) as typeof Button;

/** Scheduled game: when it starts on its own, and the way to start it sooner. */
export const Scheduled = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 6,
  [theme.breakpoints.up("lg")]: { alignItems: "flex-end" },
}));

export const Pill = styled("span")({
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "7px 14px 7px 12px",
  borderRadius: 999,
  backgroundColor: colors.tealSoft,
  color: colors.teal,
  fontSize: "0.8125rem",
  lineHeight: "14px",
  fontWeight: 600,
});

export const TextButton = styled("button")({
  ...link,
  margin: "-4px 0",
  padding: "4px 0",
  fontSize: "0.8125rem",
  lineHeight: "14px",
  "&:disabled": { color: colors.muted, textDecoration: "none" },
});

export const Share = styled("div")(({ theme }) => ({
  position: "relative",
  zIndex: 1,
  gridColumn: "1 / -1",
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  minWidth: 0,
  [theme.breakpoints.up("lg")]: { gridColumn: "2 / -1" },
}));

/** A copy button that shows what it copies. */
export const Chip = styled("button")({
  display: "inline-flex",
  alignItems: "center",
  gap: 10,
  maxWidth: "100%",
  padding: "8px 10px 8px 12px",
  border: "1px solid rgba(10, 38, 41, 0.1)",
  borderRadius: 8,
  backgroundColor: colors.white,
  "& span": {
    ...monoCaps,
    flexShrink: 0,
    fontSize: "0.6875rem",
    lineHeight: "11px",
    letterSpacing: "0.16em",
    color: colors.muted,
  },
  "& strong": {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: "0.875rem",
    lineHeight: "16px",
    fontWeight: 600,
    color: colors.ink,
  },
  "& img": { flexShrink: 0 },
  "&:hover": { borderColor: colors.teal },
  "&:focus-visible": focusRing,
});

/* A finished game: name and link on a phone, one row with the date and players from a tablet. */

export const PastItem = styled("li")(({ theme }) => ({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr) auto",
  gridTemplateAreas: '"name name link" "date played played"',
  alignItems: "center",
  gap: "4px 16px",
  padding: "12px 16px",
  borderRadius: 10,
  backgroundColor: colors.surface,
  "&:hover": { backgroundColor: colors.line },
  "& h3": {
    gridArea: "name",
    fontSize: "0.9375rem",
    lineHeight: 1.3,
    fontWeight: 600,
    color: colors.ink,
    overflowWrap: "anywhere",
  },
  "& a": { gridArea: "link", justifySelf: "end" },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1fr) 160px 140px 120px",
    gridTemplateAreas: '"name date played link"',
    minHeight: 50,
    paddingTop: 0,
    paddingBottom: 0,
  },
}));

/** "Results": the link behind the whole row. */
export const PastLink = styled(TextLink)(stretched(10));

export const PastDate = styled("span")({
  gridArea: "date",
  fontFamily: fonts.mono,
  fontSize: "0.8125rem",
  color: colors.muted,
});

export const PastPlayed = styled("span")({
  gridArea: "played",
  fontSize: "0.875rem",
  fontWeight: 500,
  color: colors.inkSoft,
});
