/** Building blocks shared by the fan screens. */
import { TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Stack = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 22,
  textAlign: "left",
});

export const Cards = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
});

/** A form by default; pass `as="section"` for a card without fields. */
export const Card = styled("form")({
  display: "flex",
  flexDirection: "column",
  gap: 12,
  padding: 20,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.04)",
});

export const CardTitle = styled("h2")({
  fontFamily: fonts.body,
  fontSize: "1.125rem",
  fontWeight: 700,
  letterSpacing: "normal",
  lineHeight: 1.2,
});

export const Muted = styled("p")({
  color: colors.muted,
  fontSize: "0.875rem",
});

const StatusIcon = styled("span")({
  display: "grid",
  placeItems: "center",
  width: 26,
  height: 26,
  borderRadius: "50%",
  color: colors.white,
  fontSize: "0.8125rem",
});

export const ErrorIcon = styled(StatusIcon)({ backgroundColor: colors.red });

export const SuccessIcon = styled(StatusIcon)({
  backgroundColor: colors.green,
});

export const Field = styled(TextField)({
  "& .MuiInputBase-root": { minHeight: 58, fontSize: "1.125rem" },
});
