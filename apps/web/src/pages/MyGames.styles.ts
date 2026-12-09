import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";

/** "No games yet": a faded placeholder list and a short hint. */
export const Empty = styled("div")({
  textAlign: "center",
  "& > div": { textAlign: "left" },
  "& > div > div": {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 12px",
  },
  "& .MuiSkeleton-root": { margin: "4px 0", backgroundColor: "#ececea" },
  "& > strong": { display: "block", padding: "22px 0 6px", fontSize: "1.0625rem" },
  "& > p": { padding: "0 16px", fontSize: "0.8125rem", color: colors.muted },
});
