import { Link } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Field } from "../components/fanScreen.styles";
import { colors, fonts } from "../theme/theme";

export const Root = styled("section")({
  display: "flex",
  flexDirection: "column",
  // The screen below the header and inside the paddings of the layout.
  minHeight: "calc(100svh - 122px)",
});

export const Back = styled(Link)({
  alignSelf: "flex-start",
  paddingBottom: 12,
  fontSize: "0.8125rem",
  color: colors.muted,
}) as typeof Link;

/** The fields of one card: label above, input below. */
export const Group = styled("div")({
  display: "flex",
  flexDirection: "column",
  gap: 8,
  padding: 18,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.04)",
  marginTop: 16,
});

export const Label = styled("label")({
  paddingTop: 4,
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: colors.muted,
  "&:first-of-type": { paddingTop: 0 },
});

export const SettingsField = styled(Field)({
  "& .MuiInputBase-root": { minHeight: 44, fontSize: "0.9375rem" },
});
