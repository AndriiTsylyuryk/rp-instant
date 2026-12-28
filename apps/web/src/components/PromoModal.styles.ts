import { Button, ButtonBase } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

/** A letter and the answer: a promo has no right answer to mark. */
export const AnswerRow = styled("div")({
  display: "grid",
  gridTemplateColumns: "28px 1fr",
  alignItems: "center",
  columnGap: 10,
});

/** The sponsor's name and its logo box: one line from a tablet up, the name alone on its line on a phone. */
export const SponsorRow = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 10,
  "& > .MuiTextField-root": { flex: "1 1 100%", minWidth: 0 },
  [theme.breakpoints.up("sm")]: {
    flexWrap: "nowrap",
    "& > .MuiTextField-root": { flexBasis: 0 },
  },
}));

/** Figma "Logo upload": the logo and "Replace", as tall as the field; opens the file picker. */
export const LogoButton = styled(ButtonBase)({
  gap: 12,
  height: 46,
  padding: "0 16px 0 12px",
  borderRadius: 10,
  border: `1px solid ${colors.border}`,
  backgroundColor: colors.white,
  fontFamily: "inherit",
  fontSize: "0.8125rem",
  color: colors.muted,
  whiteSpace: "nowrap",
  "&:hover": { borderColor: colors.borderStrong },
  "&.Mui-focusVisible": { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
});

export const RemoveLogo = styled(Button)({
  minWidth: 0,
  padding: "4px 6px",
  fontSize: "0.8125rem",
  color: colors.muted,
});
