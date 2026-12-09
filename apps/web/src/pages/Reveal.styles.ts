import { keyframes, styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

const enter = keyframes({
  from: { opacity: 0, transform: "translateY(10px) scale(0.96)" },
});
const pop = keyframes({
  from: { opacity: 0, transform: "scale(0.4)" },
  "70%": { transform: "scale(1.15)" },
});
const shake = keyframes({
  "20%, 60%": { transform: "translateX(-8px)" },
  "40%, 80%": { transform: "translateX(8px)" },
});
const motion = "@media (prefers-reduced-motion: no-preference)";

/** The place of the right answer until the server tells which one it is. */
export const Pending = styled("div")({
  minHeight: 66,
  borderRadius: 12,
  border: `1px dashed ${colors.border}`,
});

export const Answers = styled("div")({
  display: "grid",
  gap: 8,
  paddingTop: 12,
});

export const Answer = styled("div", {
  shouldForwardProp: (prop) => prop !== "correct",
})<{ correct: boolean }>(({ correct }) => {
  const color = correct ? colors.green : colors.red;
  return {
    display: "flex",
    alignItems: "center",
    gap: 14,
    minHeight: 66,
    padding: "8px 16px",
    borderRadius: 12,
    border: `1px solid ${color}`,
    backgroundColor: correct ? "#e6f5ee" : "#fdeeec",
    fontWeight: 600,
    [motion]: {
      animation: correct
        ? `${enter} 0.35s ease-out`
        : `${shake} 0.45s ease-in-out`,
      "& > span:last-of-type": {
        animation: `${pop} 0.4s ease-out 0.15s backwards`,
      },
    },
    "& > span:first-of-type": {
      flexShrink: 0,
      display: "grid",
      placeItems: "center",
      width: 32,
      height: 32,
      borderRadius: 7,
      backgroundColor: color,
      color: colors.white,
      fontSize: "0.8125rem",
    },
    "& > span:last-of-type": {
      marginLeft: "auto",
      color,
      fontSize: "1.25rem",
    },
  };
});

export const Gained = styled("p", {
  shouldForwardProp: (prop) => prop !== "scored",
})<{ scored: boolean }>(({ scored }) => ({
  paddingTop: 20,
  textAlign: "center",
  fontFamily: fonts.heading,
  fontSize: "2.75rem",
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.04em",
  color: scored ? colors.green : "#8b9899",
  [motion]: { animation: `${pop} 0.5s ease-out` },
}));

export const Rank = styled("p")({
  padding: "8px 0 18px",
  textAlign: "center",
  fontSize: "0.8125rem",
  color: colors.muted,
  "& strong": { color: colors.ink },
});
