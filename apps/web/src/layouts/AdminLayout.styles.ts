import { ButtonBase, Container, Tab, Tabs } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

export const Header = styled("header")({
  backgroundColor: colors.white,
  borderBottom: `1px solid ${colors.border}`,
});

/** Logo and club, then the tabs; the avatar is pushed right. On a phone the tabs wrap onto a second row. */
export const HeaderRow = styled(Container)(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  maxWidth: "none !important", // the header is full width, only the page below is a column
  columnGap: 14,
  rowGap: 8,
  paddingTop: 12,
  paddingBottom: 12,
  [theme.breakpoints.up("md")]: {
    flexWrap: "nowrap",
    columnGap: 28,
    minHeight: 64,
    paddingTop: 0,
    paddingBottom: 0,
  },
}));

export const Club = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: 14,
  minWidth: 0,
  "& > span": {
    fontSize: "0.875rem",
    fontWeight: 600,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& > i": { width: 1, height: 22, flexShrink: 0, backgroundColor: colors.border },
});

export const NavTabs = styled(Tabs)(({ theme }) => ({
  order: 3,
  flexBasis: "100%",
  minHeight: 34,
  [theme.breakpoints.up("md")]: { order: 0, flexBasis: "auto", flex: 1 },
  "& .MuiTabs-flexContainer": { gap: 4 },
}));

export const NavTab = styled(Tab)({
  minHeight: 34,
  minWidth: 0,
  padding: "0 14px",
  borderRadius: 999,
  color: colors.inkSoft,
  fontSize: "0.875rem",
  fontWeight: 500,
  "&.Mui-selected": {
    backgroundColor: colors.tealTint,
    color: colors.teal,
    fontWeight: 600,
  },
}) as typeof Tab;

export const AvatarButton = styled(ButtonBase)({
  marginLeft: "auto",
  width: 34,
  height: 34,
  borderRadius: "50%",
  backgroundColor: colors.tealTint,
  color: colors.teal,
  fontSize: "0.8125rem",
  fontWeight: 700,
  "&:focus-visible": { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
});

export const Main = styled(Container)(({ theme }) => ({
  paddingTop: 24,
  paddingBottom: 40,
  [theme.breakpoints.up("md")]: { paddingTop: 36 },
})) as typeof Container;
