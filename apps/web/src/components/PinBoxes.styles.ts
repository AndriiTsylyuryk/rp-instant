import { alpha, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

export const Boxes = styled("div")(({ theme }) => ({
  position: "relative",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: 6,
  fontFamily: fonts.heading,
  fontWeight: 700,
  "& input": {
    position: "absolute",
    inset: 0,
    zIndex: 1,
    width: "100%",
    height: "100%",
    opacity: 0,
    fontSize: 16, // iOS zooms into a field with smaller text
  },
  "& span": {
    display: "flex",
    flex: "0 1 45px",
    minWidth: 0,
    height: 58,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    border: `1px solid ${alpha(colors.white, 0.16)}`,
    backgroundColor: alpha(colors.white, 0.04),
    fontSize: "1.75rem",
  },
  "& span:not(:empty)": { backgroundColor: alpha(colors.white, 0.1) },
  "& b": { fontSize: "1.25rem", color: colors.faintOnDark },
  "&[data-invalid] span": { borderColor: colors.red },
  "& input:focus ~ span[data-next]": {
    border: `2px solid ${colors.lime}`,
    boxShadow: `0 0 24px ${alpha(colors.lime, 0.35)}`,
  },
  "& input:focus ~ span[data-next]:empty::after": {
    content: '""',
    width: 2,
    height: 26,
    backgroundColor: colors.lime,
  },
  [theme.breakpoints.up("md")]: {
    gap: 12,
    "& span": { flexBasis: 84, height: 100, borderRadius: 16, fontSize: "3rem" },
    "& b": { fontSize: "2rem" },
    "& input:focus ~ span[data-next]:empty::after": { height: 44 },
  },
}));
