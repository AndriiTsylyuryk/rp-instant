import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import type { CSSObject, Theme } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

/** Small mono caps: the caption of a field and of "Signed in as". */
const caps = {
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: colors.muted,
} as const;

/** The title and the two cards, 24px apart. */
export const Page = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 24,
  [theme.breakpoints.up("md")]: { "& > h1": { fontSize: "2.5rem", lineHeight: 1.05 } },
}));

/** Loading text. */
export const Note = styled("p")({
  fontSize: "0.875rem",
  color: colors.muted,
});

/** The account card and the club card: one under the other on a phone, side by side from `md`. */
export const Columns = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 22,
  alignItems: "stretch",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "1fr 1fr" },
}));

const card = ({ theme }: { theme: Theme }): CSSObject => ({
  display: "flex",
  flexDirection: "column",
  gap: 24,
  minWidth: 0,
  padding: 20,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.06)",
  [theme.breakpoints.up("sm")]: { padding: 30 },
});

/** A white card; its blocks are 24px apart. */
export const Card = styled("div")(card);

/** The same card as a form. */
export const FormCard = styled("form")(card);

/** The card's title, and what the card is for under it. */
export const Heading = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 6,
  "& h2": { fontFamily: fonts.body, fontSize: "1.125rem", fontWeight: 700, lineHeight: "22px", color: colors.ink },
  "& p": { fontSize: "0.875rem", lineHeight: "20px", color: colors.muted },
});

export const Divider = styled("hr")({
  width: "100%",
  height: 1,
  margin: 0,
  border: 0,
  backgroundColor: colors.line,
});

// ───── your account ─────

/** The avatar, who is signed in, and the way out; the button drops under them on a narrow card. */
export const Signed = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 14,
});

export const Avatar = styled("span")({
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  width: 40,
  height: 40,
  borderRadius: "50%",
  backgroundColor: colors.tealTint,
  fontSize: "0.8125rem",
  fontWeight: 700,
  lineHeight: 1,
  color: colors.teal,
});

export const Who = styled("div")({
  display: "flex",
  flex: "1 1 160px",
  flexDirection: "column",
  gap: 6,
  minWidth: 0,
  "& strong": {
    fontSize: "1rem",
    fontWeight: 500,
    lineHeight: "20px",
    color: colors.ink,
    overflowWrap: "anywhere",
  },
});

export const Caps = styled("span")(caps);

export const LogOut = styled(Button)({
  gap: 8,
  minHeight: 40,
  padding: "0 18px 0 16px",
  fontSize: "0.9375rem",
  lineHeight: "20px",
  "& .MuiButton-startIcon": { margin: 0 },
});

/** The password block: its own form, so Enter sends the link. */
export const Password = styled("form")({
  display: "flex",
  flexDirection: "column",
  gap: 20,
});

export const PasswordHead = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: 14,
  "& > span": {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.tealMist,
  },
  "& div": { display: "flex", flexDirection: "column", gap: 4, minWidth: 0, lineHeight: "20px" },
  "& h3": { fontSize: "1rem", fontWeight: 700, color: colors.ink },
  "& p": { fontSize: "0.875rem", color: colors.muted },
});

/** The three steps in a warm box; the numbers are drawn by the list, in small white circles. */
export const Steps = styled("ol")({
  display: "flex",
  flexDirection: "column",
  gap: 14,
  margin: 0,
  padding: 18,
  borderRadius: 12,
  backgroundColor: colors.creamSoft,
  listStyle: "none",
  counterReset: "step",
  "& li": {
    display: "flex",
    gap: 12,
    fontSize: "0.875rem",
    lineHeight: "22px",
    color: colors.inkSoft,
    counterIncrement: "step",
    overflowWrap: "anywhere",
  },
  "& li::before": {
    content: "counter(step)",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    width: 22,
    height: 22,
    border: `1px solid ${colors.border}`,
    borderRadius: "50%",
    backgroundColor: colors.white,
    fontSize: "0.75rem",
    fontWeight: 600,
    lineHeight: 1,
    color: colors.teal,
  },
  "& strong": { fontWeight: 600, color: colors.ink },
});

export const EmailButton = styled(Button)({
  alignSelf: "flex-start",
  gap: 10,
  minHeight: 46,
  padding: "0 24px 0 22px",
  fontSize: "0.9375rem",
  lineHeight: "20px",
  "& .MuiButton-startIcon": { margin: 0 },
});

// ───── club ─────

/** Two fields to a row from `sm`. */
export const Fields = styled("div")(({ theme }) => ({
  display: "grid",
  gap: 20,
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "1fr 1fr", columnGap: 16 },
}));

/** A caption above its control, and what the control is for under it. */
export const Field = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
  minWidth: 0,
  "& .MuiInputBase-root": { fontSize: "1rem", color: colors.ink },
  // The same 46px for a text box and a drop-down; the drop-down keeps MUI's room for its arrow.
  "& .MuiInputBase-input": {
    height: 46,
    boxSizing: "border-box",
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 16,
  },
  "& input.MuiInputBase-input": { paddingRight: 14 },
  "& .MuiNativeSelect-icon": { right: 14, top: "calc(50% - 8px)", width: 16, height: 16 },
  "& .MuiFormHelperText-root, & .MuiFormHelperText-root.Mui-error": {
    margin: "8px 0 0",
    fontSize: "0.8125rem",
    lineHeight: "18px",
    color: colors.muted,
  },
});

export const Caption = styled("label")(caps);

/** What is saved on the left, the save button on the right. */
export const Footer = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
});

export const Saved = styled("p")({
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: "0.8125rem",
  fontWeight: 500,
  lineHeight: "18px",
  color: colors.muted,
});

export const Save = styled(Button)({
  minHeight: 46,
  marginLeft: "auto",
  padding: "0 22px",
  fontSize: "0.9375rem",
  lineHeight: "20px",
  "&.Mui-disabled": { backgroundColor: colors.disabledBg, color: colors.disabledText },
});
