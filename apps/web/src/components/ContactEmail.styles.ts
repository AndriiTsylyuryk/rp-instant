import { styled } from "@mui/material/styles";

export const Address = styled("a")({
  display: "flex",
  alignItems: "center",
  gap: 10,
  maxWidth: "100%",
  fontSize: "clamp(1.0625rem, 5.5vw, 1.25rem)", // the address keeps one line on a 320px phone
  fontWeight: 600,
  overflowWrap: "anywhere",
  "& svg": { flex: "none" },
});
