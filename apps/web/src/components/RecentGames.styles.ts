import { TableContainer } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Card = styled("div")({
  padding: "18px 20px",
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.04)",
});

export const Eyebrow = styled("h2")({
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  fontWeight: 400,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: "#007890",
});

export const Tonight = styled(Card)({
  marginTop: 18,
  "& > div": {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 14,
  },
  "& small": { display: "block", paddingTop: 6, fontSize: "0.8125rem", color: colors.muted },
  "& > div > div:last-child": { textAlign: "right" },
});

export const Place = styled("strong")({
  fontFamily: fonts.heading,
  fontSize: "2.5rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.04em",
});

export const Points = styled("strong")({
  fontFamily: fonts.heading,
  fontSize: "1.625rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.03em",
  color: "#0e7d88",
});

export const HistoryBox = styled(TableContainer)({
  marginTop: 10,
  padding: 6,
  borderRadius: 16,
  backgroundColor: colors.white,
  boxShadow: "0 0 0 1px rgba(8, 34, 39, 0.04)",
  "& td, & th": { border: 0, padding: "8px 12px", color: "inherit" },
  "& td:last-child": { width: 1, whiteSpace: "nowrap", textAlign: "right" },
  "& strong": { display: "block", fontSize: "0.875rem", overflowWrap: "anywhere" },
  "& small": {
    display: "block",
    fontFamily: fonts.mono,
    fontSize: "0.6875rem",
    color: colors.muted,
  },
  "& td:last-child strong": {
    fontFamily: fonts.heading,
    fontSize: "1rem",
    fontWeight: 800,
  },
});
