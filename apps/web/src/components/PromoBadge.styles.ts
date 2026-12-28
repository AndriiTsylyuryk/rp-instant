import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/** Figma "Badge · Promo": the yellow pill of a promo question (wizard row, phone warm-up). */
export const PromoBadge = styled("span")({
  display: "inline-block",
  flexShrink: 0,
  padding: "6px 10px",
  borderRadius: 999,
  border: `1px solid ${colors.promoLine}`,
  backgroundColor: colors.promoTint,
  color: colors.promoInk,
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
});
