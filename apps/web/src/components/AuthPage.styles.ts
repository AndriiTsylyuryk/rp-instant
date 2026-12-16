import { styled } from "@mui/material/styles";
import { HeroContent } from "../pages/Landing.styles";
import { colors } from "../theme/theme";

export const AuthContent = styled(HeroContent)(({ theme }) => ({
  justifyContent: "center",
  minHeight: "calc(100svh - 69px)", // one screen under the header
  "& > div": { width: "100%", maxWidth: 420 },
  "& h1": { color: colors.white, textAlign: "center" },
  "& form, & section": { color: colors.ink }, // the white cards on the dark stage
  [theme.breakpoints.up("md")]: { minHeight: "calc(100svh - 91px)" },
}));
