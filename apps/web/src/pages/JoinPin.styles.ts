import { OutlinedInput } from "@mui/material";
import { styled } from "@mui/material/styles";
import { fonts } from "../theme/theme";

export const PinInput = styled(OutlinedInput)({
  height: 68,
  fontFamily: fonts.heading,
  fontSize: "1.875rem",
  fontWeight: 700,
  "& input": {
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 6,
    // Balances the spacing after the last character.
    paddingLeft: 20,
  },
  "&.Mui-error fieldset": { borderWidth: 2 },
});
