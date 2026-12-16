import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

const onPanel = "rgba(255, 255, 255, 0.62)";

/** Three panels: stacked, and in one row on a wide desktop. The chip sticks out above the first. */
export const Figure = styled("figure")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 14,
  width: "100%",
  maxWidth: 520,
  paddingTop: 22,
  textAlign: "left",
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 520fr) minmax(0, 300fr) minmax(0, 340fr)",
    gap: 20,
    maxWidth: "none",
  },
}));

export const Panel = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: 20,
  padding: 20,
  borderRadius: 24,
  border: "1px solid rgba(255, 255, 255, 0.12)",
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  "& > p:first-of-type": {
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    fontWeight: 500,
    letterSpacing: "1.6px",
    textTransform: "uppercase",
    color: colors.lime,
  },
  "& > p:not(:first-of-type)": { fontSize: "0.875rem", color: onPanel },
  [theme.breakpoints.up("lg")]: { padding: 30, minHeight: 326 },
}));

export const Funnel = styled(Panel)(({ theme }) => ({
  position: "relative",
  "& ul": { display: "flex", flexDirection: "column", gap: 20 },
  "& li": { display: "flex", flexDirection: "column", gap: 8 },
  "& li p": { display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: "0.9375rem", color: onPanel },
  "& b": { fontFamily: fonts.heading, fontSize: "1.875rem", fontWeight: 700, lineHeight: 1, color: colors.white },
  "& li > span": { height: 14, overflow: "hidden", borderRadius: 7, backgroundColor: "rgba(255, 255, 255, 0.08)" },
  "& li > span > span": { display: "block", height: "100%", borderRadius: 7 },
  [theme.breakpoints.up("lg")]: { "& ul": { gap: 32 } },
}));

export const Chip = styled("strong")(({ theme }) => ({
  position: "absolute",
  top: -22,
  right: 10,
  padding: "10px 16px",
  borderRadius: 999,
  backgroundColor: colors.white,
  boxShadow: "0 10px 24px rgba(0, 0, 0, 0.35)",
  fontFamily: fonts.heading,
  fontSize: "0.875rem",
  fontWeight: 700,
  color: colors.ink,
  [theme.breakpoints.up("lg")]: { right: 20 },
}));

/** The ring beside its words; on a wide desktop between them. */
export const Engagement = styled(Panel)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "112px minmax(0, 1fr)",
  gridTemplateAreas: '"ring label" "ring words"',
  alignContent: "center",
  alignItems: "center",
  gap: "8px 20px",
  "& > p:first-of-type": { gridArea: "label", alignSelf: "end" },
  "& > p:last-of-type": { gridArea: "words", alignSelf: "start", fontSize: "1rem", lineHeight: 1.35, color: colors.white },
  "& br": { display: "none" },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateAreas: '"label" "ring" "words"',
    justifyItems: "center",
    gap: 20,
    textAlign: "center",
    "& > p:last-of-type": { fontSize: "0.9375rem", color: onPanel },
    "& br": { display: "inline" },
  },
}));

export const Ring = styled("div")(({ theme }) => ({
  gridArea: "ring",
  position: "relative",
  display: "grid",
  placeItems: "center",
  width: 112,
  height: 112,
  "& svg": { position: "absolute", inset: 0, fill: "none", strokeWidth: 10 },
  "& b": { fontFamily: fonts.heading, fontSize: "1.875rem", fontWeight: 700, lineHeight: 1 },
  [theme.breakpoints.up("lg")]: { width: 170, height: 170, "& b": { fontSize: "2.875rem" } },
}));

export const Chart = styled("svg")({
  overflow: "visible",
  "& text": { fill: colors.white, fontFamily: fonts.heading, fontSize: 15, fontWeight: 700, textAnchor: "middle" },
  "& text[data-date]": { fill: onPanel, fontFamily: fonts.mono, fontSize: 11, fontWeight: 500 },
});
