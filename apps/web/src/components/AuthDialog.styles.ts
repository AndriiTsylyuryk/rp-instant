import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

export const Dialog = styled("dialog")({
  width: "calc(100% - 32px)",
  maxWidth: 420,
  padding: 20,
  border: 0,
  borderRadius: 16,
  backgroundColor: colors.cream,
  color: colors.ink,
  "&::backdrop": { backgroundColor: "rgba(0, 0, 0, 0.5)" },
});
