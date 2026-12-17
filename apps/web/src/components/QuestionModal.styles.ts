import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { Field } from "./Modal.styles";

export const Form = styled("form")({
  display: "flex",
  flexDirection: "column",
  gap: 22,
});

export const QuestionField = styled(Field)({
  "& .MuiInputBase-input": { fontSize: "1rem", fontWeight: 400 },
});

/** "Answers · always 4" and what to do, on one line when they fit. */
export const AnswersHead = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: "4px 16px",
  "& p": { fontSize: "0.8125rem", lineHeight: 1.5, color: colors.muted },
});

/** A letter, the answer and the button that marks it right; on a phone the button goes under the answer. */
export const Row = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "28px 1fr",
  alignItems: "center",
  gap: 8,
  columnGap: 10,
  "& > button": { gridColumn: 2, justifySelf: "start" },
  // The right answer's box is tinted and outlined in teal.
  "&[data-right] .MuiOutlinedInput-root": { backgroundColor: colors.tealTint },
  "&[data-right] .MuiOutlinedInput-notchedOutline": { borderColor: colors.teal, borderWidth: 2 },
  "&[data-right] .MuiInputBase-input": { fontWeight: 600 },
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "28px 1fr 132px",
    "& > button": { gridColumn: "auto" },
  },
}));

export const Letter = styled("span")({
  display: "grid",
  placeItems: "center",
  width: 28,
  height: 28,
  borderRadius: 8,
  backgroundColor: colors.surface,
  fontFamily: fonts.mono,
  fontSize: "0.8125rem",
  fontWeight: 500,
  color: colors.inkSoft,
  "[data-right] > &": { backgroundColor: colors.teal, color: colors.white },
});

/** "Mark as right", or "✓ Right answer" once it is: a pill, white or flat teal. */
export const RightButton = styled(Button)({
  minWidth: 132,
  minHeight: 32,
  padding: 0,
  borderRadius: 999,
  fontSize: "0.8125rem",
  lineHeight: 1,
  "&.MuiButton-outlined": { color: colors.inkSoft, fontWeight: 500 },
  "&.MuiButton-contained": { backgroundImage: "none", backgroundColor: colors.teal },
});

/** "Delete": plain red text before Cancel and Save. */
export const DeleteButton = styled(Button)({
  minHeight: 0,
  padding: "8px",
  fontSize: "0.875rem",
});
