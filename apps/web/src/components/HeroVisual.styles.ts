import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

// A scaled-down picture of the product, drawn at the size of the design (350px
// wide), so the font sizes are tiny on purpose.
const text = (size: number, weight: number, font = fonts.body) => ({
  fontFamily: font,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1,
});

const mono = (size: number) => ({
  ...text(size, 500, fonts.mono),
  textTransform: "uppercase" as const,
  letterSpacing: "0.22em",
});

const Row = styled("div")({ display: "flex", alignItems: "center" });

export const Visual = styled("div")({
  position: "relative",
  width: 350,
  height: 601,
  margin: "0 auto",
});

const Badge = styled("span")({
  ...text(5.7, 800, fonts.heading),
  padding: "2px 3.8px",
  backgroundColor: colors.lime,
  borderRadius: "3.8px 1.4px",
  color: colors.ink,
  letterSpacing: "-0.03em",
});

export const ScreenBadge = Badge;
export const PhoneBadge = styled(Badge)({
  ...text(8, 800, fonts.heading),
  padding: "2px 5px",
  borderRadius: "5px 2px",
});

export const BigScreen = styled("div")({
  position: "absolute",
  inset: "0 0 auto 0",
  height: 197,
  overflow: "hidden",
  padding: 14,
  backgroundColor: colors.ink,
  border: "0.4px solid rgba(255, 255, 255, 0.12)",
  borderRadius: 5,
  boxShadow: "0 14.6px 29.2px rgba(0, 0, 0, 0.5)",
  "&::before": {
    content: '""',
    position: "absolute",
    left: -104,
    top: 93,
    width: 246,
    height: 246,
    borderRadius: "50%",
    background:
      "radial-gradient(closest-side, #0f6467 0%, #0b4448 40%, rgba(11, 68, 72, 0) 100%)",
  },
  "& > *": { position: "relative" },
});

export const ScreenBar = styled(Row)({
  justifyContent: "space-between",
  marginBottom: 22,
});

export const Caption = styled("span")({
  ...mono(4.4),
  color: colors.softOnDark,
});

export const QuestionRow = styled(Row)({ gap: 9, marginBottom: 8 });

export const QuestionText = styled("p")({
  ...text(16.4, 800, fonts.heading),
  flex: 1,
  paddingTop: 5,
  lineHeight: "17px",
  letterSpacing: "-0.045em",
  color: colors.white,
});

export const Ring = styled("span")({
  ...text(15, 800, fonts.heading),
  display: "grid",
  placeItems: "center",
  width: 38,
  height: 38,
  border: `1.1px solid ${colors.lime}`,
  borderRadius: "50%",
  color: colors.lime,
});

export const ScreenAnswers = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 4.4,
});

export const ScreenAnswer = styled(Row)({
  ...text(9.3, 500),
  gap: 5.5,
  height: 31.7,
  padding: "0 8.2px",
  backgroundColor: "#193236",
  border: "0.5px solid #364b4f",
  borderRadius: 3.8,
  color: colors.white,
  "& span": {
    ...text(7.7, 700),
    display: "grid",
    placeItems: "center",
    width: 16.4,
    height: 16.4,
    backgroundColor: "#354b4e",
    borderRadius: 2.2,
  },
});

export const Phone = styled("div")({
  position: "absolute",
  left: 83,
  top: 173,
  width: 185,
  height: 400,
  overflow: "hidden",
  backgroundColor: colors.cream,
  borderRadius: 16,
  boxShadow: "0 19px 38px rgba(0, 0, 0, 0.55)",
});

export const PhoneTop = styled("div")({
  backgroundColor: colors.ink,
  padding: "0 9.5px 4.7px",
  "& > div:first-of-type": {
    ...text(6, 600),
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: 19,
    color: colors.white,
  },
  "& > div:last-of-type": { padding: "5.7px 0 3.8px" },
});

export const PhoneBar = styled(Row)({
  ...text(5.7, 400, fonts.mono),
  justifyContent: "space-between",
  padding: "5.7px 9.5px 6.6px",
  backgroundColor: colors.ink,
  borderTop: "0.5px solid rgba(255, 255, 255, 0.08)",
  color: "#c5d2d3",
  "& b": { ...text(7.6, 800, fonts.heading), color: colors.lime },
});

export const PhoneQuestion = styled("p")({
  ...text(8.5, 700, fonts.heading),
  margin: "7.6px 7.6px 0",
  padding: 8.5,
  lineHeight: "11px",
  backgroundColor: colors.ink,
  borderRadius: 7.6,
  color: colors.white,
});

export const PhoneAnswer = styled(Row)({
  ...text(7.6, 600),
  gap: 6.6,
  height: 31.3,
  margin: "5.7px 7.6px 0",
  padding: "0 7.6px",
  backgroundColor: "#e6f5ee",
  border: "0.5px solid #1a8f63",
  borderRadius: 5.7,
  color: colors.ink,
  "& span": {
    ...text(6.2, 600),
    display: "grid",
    placeItems: "center",
    width: 15.2,
    height: 15.2,
    backgroundColor: colors.green,
    borderRadius: 3.3,
    color: colors.white,
  },
  "& b": { ...text(9.5, 600), marginLeft: "auto", color: colors.green },
});

export const Gained = styled("p")({
  ...text(20.9, 800, fonts.heading),
  padding: "9.5px 0 0",
  textAlign: "center",
  letterSpacing: "-0.04em",
  color: colors.green,
});

export const Rank = styled("p")({
  ...text(6.2, 400),
  padding: "3.8px 0 8.5px",
  textAlign: "center",
  color: colors.muted,
});

export const Board = styled("div")({
  padding: "0 7.6px",
  "& > p": { ...mono(4.7), color: "#007890" },
  "& > div": {
    display: "flex",
    flexDirection: "column",
    gap: 2.9,
    paddingTop: 4.7,
  },
});

export const BoardRow = styled(Row)({
  ...text(7.1, 600),
  gap: 5.7,
  height: 20.9,
  padding: "0 7.6px",
  backgroundColor: "#f6f7f7",
  borderRadius: 4.7,
  color: colors.ink,
  "&[data-variant='leader']": {
    background: "linear-gradient(90deg, #f7fee5 0%, #f6f7f7 70%)",
    border: "0.5px solid #e3f3a8",
  },
  "&[data-variant='me']": {
    backgroundColor: "#e6f6f2",
    border: "0.5px solid #b9e1d8",
  },
  "& > small": { ...text(6.2, 400, fonts.mono), color: colors.muted },
  "& > i": {
    ...text(4.7, 500, fonts.mono),
    display: "grid",
    placeItems: "center",
    width: 12.3,
    height: 12.3,
    backgroundColor: colors.white,
    border: "0.5px solid #d9dcd8",
    borderRadius: "50%",
    color: "#3d5357",
    fontStyle: "normal",
  },
  "&[data-variant='me'] > i": {
    background: "linear-gradient(135deg, #1f9293, #5fe0bd)",
    border: 0,
    color: colors.white,
  },
  "& > em": {
    ...mono(4.3),
    padding: "2px 3.3px",
    backgroundColor: colors.mint,
    borderRadius: 99,
    color: "#07424b",
    fontStyle: "normal",
    letterSpacing: "0.14em",
  },
  "& > b": {
    ...text(7.1, 700, fonts.heading),
    marginLeft: "auto",
    letterSpacing: "-0.01em",
  },
  "&[data-variant='me'] > b": { color: "#0e7d88" },
});
