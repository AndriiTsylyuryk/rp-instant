import { ButtonBase, Menu, MenuItem } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

export const Pill = styled(ButtonBase)({
  gap: 8,
  height: 34,
  padding: "0 12px 0 4px",
  borderRadius: 999,
  border: "1px solid #364b4f",
  backgroundColor: "rgba(255, 255, 255, 0.08)",
  color: colors.white,
  fontSize: "0.8125rem",
  fontWeight: 600,
  "&[aria-expanded='true']": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
  "&:focus-visible": { outline: `2px solid ${colors.lime}`, outlineOffset: 2 },
});

export const Avatar = styled("span")({
  display: "grid",
  placeItems: "center",
  width: 26,
  height: 26,
  borderRadius: 13,
  backgroundImage: "linear-gradient(135deg, #1e9aa4, #3ab9b2 50%, #54d8c1)",
  color: colors.ink,
  fontSize: "0.6875rem",
  fontWeight: 700,
});

export const Name = styled("span")({
  maxWidth: 150,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const Chevron = styled("span")({
  width: 7,
  height: 7,
  marginTop: -3,
  borderBottom: "1.5px solid #c5d2d3",
  borderRight: "1.5px solid #c5d2d3",
  transform: "rotate(45deg)",
  "[aria-expanded='true'] > &": { marginTop: 3, transform: "rotate(-135deg)" },
});

export const Dropdown = styled(Menu)({
  "& .MuiPaper-root": {
    width: 210,
    marginTop: 8,
    padding: 6,
    borderRadius: 14,
    boxShadow:
      "0 0 0 1px rgba(8, 34, 39, 0.06), 0 18px 40px -12px rgba(8, 34, 39, 0.35)",
  },
  "& .MuiList-root": { padding: 0 },
});

export const Item = styled(MenuItem)({
  minHeight: 44,
  borderRadius: 10,
  fontSize: "0.875rem",
  fontWeight: 500,
  "&.Mui-selected, &.Mui-selected:hover": {
    backgroundColor: colors.cream,
    fontWeight: 600,
  },
  "&[data-danger]": { color: colors.red },
}) as typeof MenuItem;
