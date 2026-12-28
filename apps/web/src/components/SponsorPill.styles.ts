import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/** Figma "SponsorPill" (phone 1h, big screen 2b): "presented by" and the logo on a white plate. */
export const Pill = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: 10,
  minWidth: 0,
  fontFamily: fonts.mono,
  fontSize: 9,
  letterSpacing: "0.24em",
  textTransform: "uppercase",
  color: colors.mutedOnDark,
});

export const Plate = styled("span")({
  display: "flex",
  alignItems: "center",
  height: 24,
  padding: "0 7px",
  borderRadius: 5,
  backgroundColor: colors.white,
  "& img": { display: "block", height: 19, maxWidth: 96, objectFit: "contain" },
});

/** A sponsor with a name and no logo. */
export const Name = styled("span")({
  fontFamily: fonts.heading,
  fontSize: "0.875rem",
  fontWeight: 700,
  letterSpacing: 0,
  textTransform: "none",
  color: colors.white,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

/** The logo on a white plate with an outline, on a white card (the wizard row, the promo modal). */
export const LogoPlate = styled(Plate)({
  flexShrink: 0,
  justifyContent: "center",
  minWidth: 74,
  border: `1px solid ${colors.border}`,
});
