import { Container, Link } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

export const Header = styled("header")({
  backgroundColor: colors.ink,
});

/** The phone-wide column of the fan screens; the header background stays full width. */
export const Column = styled(Container)(({ theme }) => ({
  maxWidth: 480,
  paddingLeft: 24,
  paddingRight: 24,
  [theme.breakpoints.up("sm")]: { paddingLeft: 24, paddingRight: 24 },
  [theme.breakpoints.up("md")]: { paddingLeft: 24, paddingRight: 24 },
}));

export const HeaderRow = styled(Column)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingTop: 16,
  paddingBottom: 16,
});

export const NavItem = styled(Link)({
  color: colors.white,
  fontSize: "0.875rem",
  fontWeight: 600,
  padding: "4px 0",
  "&:focus-visible": { outline: `2px solid ${colors.lime}`, outlineOffset: 2 },
}) as typeof Link;

export const Main = styled(Column)({
  paddingTop: 24,
  paddingBottom: 32,
}) as typeof Container;
