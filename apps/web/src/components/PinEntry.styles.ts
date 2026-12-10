import { InputBase } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Form = styled("form")({
  display: "flex",
  alignItems: "center",
  gap: 12,
  width: "100%",
  padding: "8px 8px 8px 20px",
  backgroundColor: "rgba(255, 255, 255, 0.06)",
  border: "1px solid rgba(255, 255, 255, 0.18)",
  borderRadius: 14,
  "&:focus-within": { borderColor: colors.lime },
});

export const Input = styled(InputBase)({
  flex: 1,
  minWidth: 0,
  fontFamily: fonts.body,
  fontSize: "1.0625rem",
  color: colors.white,
  "& input": { padding: 0, textTransform: "uppercase" },
  "& input::placeholder": {
    color: colors.softOnDark,
    opacity: 1,
    textTransform: "none",
  },
});
