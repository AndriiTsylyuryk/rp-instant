import { Snackbar } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

/** "Saved to the question bank", "Copied": a dark pill just under the admin header, gone after a few seconds. */
export const Toast = styled(Snackbar)(({ theme }) => ({
  [theme.breakpoints.up("md")]: { top: 79 },
  "& .MuiSnackbarContent-root": {
    minWidth: 0,
    padding: "12px 18px 12px 16px",
    borderRadius: 10,
    backgroundColor: colors.ink,
    boxShadow: "0 8px 24px rgba(8, 34, 39, 0.22)",
    color: colors.white,
    fontSize: "0.875rem",
    fontWeight: 500,
    lineHeight: 1.2,
  },
  "& .MuiSnackbarContent-message": { padding: 0 },
}));
