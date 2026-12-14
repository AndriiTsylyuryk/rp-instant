import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

const base = {
  minHeight: 50,
  padding: "15px 22px",
  borderRadius: 10,
  fontSize: "0.9375rem",
  lineHeight: "20px",
  whiteSpace: "nowrap",
  // the arrow is a glyph in the size of the label, 10px after it (MUI draws an end icon at 20px)
  "& .MuiButton-endIcon": { marginLeft: "10px", marginRight: 0, "& > *:nth-of-type(1)": { fontSize: "inherit" } },
} as const;

/** Primary button on a dark background. */
export const LimeButton = styled(Button)({
  ...base,
  backgroundColor: colors.lime,
  backgroundImage: "none",
  color: colors.ink,
  "&:hover": { backgroundColor: colors.lime, filter: "brightness(1.05)" },
  "&.Mui-focusVisible": { outlineColor: colors.lime },
}) as typeof Button;

/** Primary button on a light background. */
export const InkButton = styled(Button)({
  ...base,
  backgroundColor: colors.ink,
  backgroundImage: "none",
  color: colors.white,
  "&:hover": { backgroundColor: colors.ink, filter: "brightness(1.2)" },
}) as typeof Button;

/** Secondary button on a dark background. */
export const OutlineButton = styled(Button)({
  ...base,
  border: "1px solid rgba(255, 255, 255, 0.28)",
  color: colors.white,
  "&:hover": { borderColor: colors.white, backgroundColor: "transparent" },
}) as typeof Button;
