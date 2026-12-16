import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../../theme/theme";

/** Small mono caps: the title of a card and the caption of a field. */
const caps = {
  fontFamily: fonts.mono,
  fontSize: "0.6875rem",
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: colors.muted,
} as const;

/** The page is a column of blocks 22px apart, no wider than a form card. */
export const Page = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 22,
  maxWidth: 638,
});

/** Loading text. */
export const Note = styled("p")({
  fontSize: "0.875rem",
  color: colors.muted,
});

/** A white card with one form: its title, the fields (two to a row from `sm`), the button. */
export const Card = styled("form")(({ theme }) => ({
  display: "grid",
  gap: 20,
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

export const CardTitle = styled("h2")(caps);

/** A caption above its control, and what the control is for under it. */
export const Field = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
  "& .MuiInputBase-root": { fontSize: "1rem", color: colors.ink },
  // The same 46px for a text box and a drop-down; the drop-down keeps MUI's room for its arrow.
  "& .MuiInputBase-input": {
    height: 46,
    boxSizing: "border-box",
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 16,
  },
  "& input.MuiInputBase-input": { paddingRight: 16 },
  "& .MuiFormHelperText-root, & .MuiFormHelperText-root.Mui-error": {
    margin: 0,
    fontSize: "0.8125rem",
    lineHeight: 1.5,
    color: colors.muted,
  },
});

export const Caption = styled("label")(caps);

export const Hint = styled("p")({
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
});

export const LogOut = styled(Button)({ alignSelf: "flex-start" });
