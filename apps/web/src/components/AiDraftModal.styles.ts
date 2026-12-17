import { Checkbox, IconButton } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors } from "../theme/theme";
import { Actions } from "./Modal.styles";

/** Draft again on the left, the main button on the right. */
export const ReviewActions = styled(Actions)({ justifyContent: "space-between" });

export const Drafts = styled("ul")({
  display: "flex",
  flexDirection: "column",
  gap: 6,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

/** A grey row; a draft that is left out turns white and its question grey. */
export const Draft = styled("li")({
  display: "flex",
  alignItems: "center",
  gap: 14,
  padding: "12px 14px",
  borderRadius: 10,
  backgroundColor: colors.surface,
  "&[data-skipped]": { backgroundColor: colors.white },
  "&[data-skipped] strong": { color: colors.muted },
  "& label": { display: "flex", flex: 1, alignItems: "center", gap: 14, minWidth: 0, cursor: "pointer" },
  "& label > span:last-of-type": { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 },
  "& strong": { fontSize: "0.9375rem", lineHeight: 1.2, color: colors.ink },
  "& small": { fontSize: "0.8125rem", lineHeight: 1, color: colors.muted },
});

const Box = styled("span")({
  display: "grid",
  placeItems: "center",
  boxSizing: "border-box",
  width: 20,
  height: 20,
  borderRadius: 5,
  fontSize: "0.6875rem",
  fontWeight: 700,
  lineHeight: 1,
});

/** The empty box. */
export const BoxOff = styled(Box)({
  backgroundColor: colors.white,
  border: `1px solid ${colors.borderStrong}`,
});

/** The ticked box. */
export const BoxOn = styled(Box)({ backgroundColor: colors.teal, color: colors.white });

export const Pick = styled(Checkbox)({
  padding: 0,
  "&.Mui-focusVisible > span": { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
});

/** The pencil: a 28px target around a 16px icon. */
export const EditButton = styled(IconButton)({
  width: 28,
  height: 28,
  padding: 0,
  marginRight: -6,
});
