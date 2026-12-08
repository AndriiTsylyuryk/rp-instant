import { styled } from "@mui/material/styles";

/** Fills the screen below the header, so that "Back" sits at the bottom. */
export const AuthScreen = styled("div")({
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "stretch",
  gap: 24,
  minHeight: "calc(100svh - 116px)",
});
