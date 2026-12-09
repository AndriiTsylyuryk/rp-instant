import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const BoardTitle = styled("h2")({
  marginBottom: 10,
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  fontWeight: 400,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: "#007890",
});

export const Board = styled("ol")({
  display: "grid",
  gap: 6,
});

export const BoardRow = styled("li")({
  display: "flex",
  alignItems: "center",
  gap: 12,
  minHeight: 44,
  padding: "6px 16px",
  borderRadius: 10,
  border: "1px solid transparent",
  backgroundColor: "#f6f7f7",
  fontSize: "0.9375rem",
  fontWeight: 600,
  "&[data-leader]": {
    borderColor: "#e3f3a8",
    backgroundImage: "linear-gradient(to right, #f7fee5, #f6f7f7 70%)",
  },
  "&[data-me]": { borderColor: "#b9e1d8", backgroundColor: "#e6f6f2" },
});

export const Place = styled("span")({
  width: 26,
  flexShrink: 0,
  fontFamily: fonts.mono,
  fontSize: "0.8125rem",
  fontWeight: 400,
  color: colors.muted,
});

export const Avatar = styled("span")({
  flexShrink: 0,
  display: "grid",
  placeItems: "center",
  width: 26,
  height: 26,
  borderRadius: "50%",
  border: "1px solid #d9dcd8",
  backgroundColor: colors.white,
  fontFamily: fonts.mono,
  fontSize: "0.625rem",
  textTransform: "uppercase",
  color: "#3d5357",
  "[data-me] &": {
    borderColor: "transparent",
    backgroundImage: "linear-gradient(135deg, #1f9293, #5fe0bd)",
    color: colors.white,
  },
});

export const Name = styled("span")({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const Leader = styled("span")({
  flexShrink: 0,
  padding: "3px 7px",
  borderRadius: 999,
  backgroundColor: "#5fe0bd",
  color: "#07424b",
  fontFamily: fonts.mono,
  fontSize: "0.5625rem",
  fontWeight: 500,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  "&[data-winner]": {
    backgroundImage: "linear-gradient(to right, #f3be3e, #f7c959)",
    color: "#003a46",
  },
});

export const Points = styled("span")({
  marginLeft: "auto",
  flexShrink: 0,
  fontFamily: fonts.heading,
  fontWeight: 700,
  "[data-me] &": { color: "#0e7d88" },
});
