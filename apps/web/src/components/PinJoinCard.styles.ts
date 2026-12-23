import { TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";
import { Card } from "./fanScreen.styles";

export const PinCard = styled(Card)({ gap: 14, marginBottom: 28 });

export const PinTitle = styled("h2")({
  fontFamily: fonts.heading,
  fontSize: "1.25rem",
  fontWeight: 700,
  lineHeight: "24px",
});

/** The PIN in big heading digits, centred, as in the design. */
export const PinField = styled(TextField)({
  "& .MuiInputBase-root": { minHeight: 68, borderRadius: 10 },
  "& .MuiInputBase-input": {
    textAlign: "center",
    fontFamily: fonts.heading,
    fontSize: "1.875rem",
    fontWeight: 700,
    lineHeight: "36px",
    letterSpacing: "0.06em",
    color: colors.ink,
  },
  "& .MuiInputBase-input::placeholder": { color: colors.muted, opacity: 1 },
}) as typeof TextField;
