import { Button } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { colors } from "../theme/theme";

export const Root = styled("div")({
  display: "flex",
  flexDirection: "column",
  // The screen below the header and inside the paddings of the layout.
  minHeight: "calc(100svh - 116px)",
});

export const Lead = styled("p")({
  padding: "12px 0 20px",
  fontSize: "0.9375rem",
  lineHeight: 1.5,
  color: colors.muted,
  "& strong": { color: colors.ink },
});

export const NotNow = styled(Button)({
  marginTop: 12,
  color: colors.muted,
});

/** The small link for clubs, at the bottom of the screen. */
export const ClubLink = styled(Link)({
  marginTop: "auto",
  paddingTop: 12,
  alignSelf: "center",
  textAlign: "center",
  fontSize: "0.8125rem",
  fontWeight: 600,
  color: colors.muted,
  "&:hover": { color: colors.ink },
});
