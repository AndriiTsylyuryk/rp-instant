import { ToggleButtonGroup } from "@mui/material";
import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

/**
 * The EN | ET pill: `dark` on the ink headers, `light` on a white header or menu.
 * The buttons are styled from the group, which also clears MUI's joined borders between them.
 */
export const Group = styled(ToggleButtonGroup)({
  flexShrink: 0,
  gap: 2,
  padding: 3,
  borderRadius: 999,
  border: "1px solid rgba(255, 255, 255, 0.2)",
  "& .MuiToggleButtonGroup-grouped": {
    margin: 0,
    padding: "4px 10px",
    border: 0,
    borderRadius: 999,
    color: "rgba(255, 255, 255, 0.7)",
    fontFamily: fonts.mono,
    fontSize: "0.75rem",
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "0.04em",
  },
  "& .MuiToggleButton-root:hover": { backgroundColor: "rgba(255, 255, 255, 0.08)" },
  "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": {
    backgroundColor: colors.lime,
    color: colors.ink,
  },
  "& .MuiToggleButton-root.Mui-focusVisible": { outline: `2px solid ${colors.lime}`, outlineOffset: 2 },

  "&[data-tone='light']": {
    borderColor: colors.border,
    "& .MuiToggleButtonGroup-grouped": { padding: "6px 10px", color: colors.muted },
    "& .MuiToggleButton-root:hover": { backgroundColor: colors.cream },
    "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": {
      backgroundColor: colors.ink,
      color: colors.white,
    },
    "& .MuiToggleButton-root.Mui-focusVisible": { outlineColor: colors.teal },
  },
});
