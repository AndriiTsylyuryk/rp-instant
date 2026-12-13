import { styled } from "@mui/material/styles";
import { colors, fonts } from "../theme/theme";

// The big screen is designed on a fixed 1280×720 canvas and scaled to fit (see ScreenFrame).
const PANEL = "#193236";
const PANEL_BORDER = "#364b4f";
const ROW = "#172f34";

// The rows of the top 5 and of the winner's podium share the leader's colours and the rank.
const LEADER = { backgroundColor: "#1f3b2b", borderColor: "#3d5c32", color: colors.lime };
const RANK = { fontFamily: fonts.mono, fontWeight: 400, color: colors.mutedOnDark };

export const Stage = styled("div")({
  position: "fixed",
  inset: 0,
  overflow: "hidden",
  backgroundColor: colors.ink,
  color: colors.white,
});

export const Canvas = styled("div")({
  position: "absolute",
  left: "50%",
  top: "50%",
  width: 1280,
  height: 720,
  // The frame is scaled with an inline transform (--fit).
  "&::before": {
    content: '""',
    position: "absolute",
    left: -380,
    top: 340,
    width: 900,
    height: 900,
    background:
      "radial-gradient(circle, rgb(15, 100, 103) 0%, rgb(11, 68, 72) 40%, rgba(11, 68, 72, 0) 70%)",
  },
});

export const Top = styled("header")({
  position: "absolute",
  left: 52,
  top: 44,
  width: 1176,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  minHeight: 34,
});

export const Body = styled("main")({
  position: "absolute",
  left: 52,
  width: 1176,
  display: "flex",
  flexDirection: "column",
});

/** Small uppercase mono label. */
export const Label = styled("p")({
  fontFamily: fonts.mono,
  fontSize: 16,
  fontWeight: 500,
  lineHeight: "16px",
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: colors.softOnDark,
});

export const Headline = styled("h1")({
  fontFamily: fonts.heading,
  fontSize: 60,
  fontWeight: 800,
  lineHeight: 1.02,
  letterSpacing: "-0.045em",
  textWrap: "pretty",
});

// ───── lobby ─────

export const Lobby = styled(Body)({
  top: 106,
  height: 570,
  flexDirection: "row",
  alignItems: "center",
  gap: 56,
});

export const LobbyInfo = styled("div")({
  flex: 1,
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  padding: "4px 0 10px",
  "& h1": { fontSize: 64, letterSpacing: "-0.045em", lineHeight: "61px" },
  "& hr": { width: "100%", height: 1, border: 0, backgroundColor: PANEL_BORDER },
});

export const StartsIn = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: 28,
  "& > p": {
    fontFamily: fonts.heading,
    fontSize: 40,
    fontWeight: 800,
    letterSpacing: "-0.03em",
  },
  "& .game-timer": { margin: 0 },
  "& .game-timer path:first-of-type": { stroke: "rgba(255,255,255,0.12)" },
  "& .game-timer-text": {
    color: colors.lime,
    fontFamily: fonts.heading,
    fontSize: 64,
    fontWeight: 800,
    letterSpacing: "-0.04em",
  },
  "& .game-timer-colon": { margin: "0 0.05em" },
});

export const Pin = styled("p")({
  marginTop: 14,
  fontFamily: fonts.heading,
  fontSize: 104,
  fontWeight: 800,
  lineHeight: "94px",
  letterSpacing: "0.02em",
});

export const Join = styled("div")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 14,
  "& > div:last-of-type": { display: "flex", flexDirection: "column", alignItems: "center", gap: 10 },
  "& strong": { fontSize: 34, fontWeight: 700, letterSpacing: "-0.01em" },
});

/** The white card of the QR code. */
export const QrCard = styled("div")({
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  width: 490,
  height: 490,
  padding: 25,
  borderRadius: 24,
  backgroundColor: colors.white,
  color: colors.muted,
  textAlign: "center",
  fontFamily: fonts.mono,
  fontSize: 18,
  letterSpacing: "0.12em",
  overflowWrap: "anywhere",
});

// ───── question ─────

export const QuestionBody = styled(Body)({
  top: 158,
  height: 518,
  justifyContent: "space-between",
});

export const QuestionHead = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: 32,
  "& > div:first-of-type": { flex: 1, minWidth: 0 },
  "& h1": { marginTop: 18 },
  "& .game-timer": { margin: 0 },
  "& .game-timer path:first-of-type": { stroke: "rgba(255,255,255,0.12)" },
  "& .game-timer-text": {
    color: colors.lime,
    fontFamily: fonts.heading,
    fontSize: 56,
    fontWeight: 800,
  },
});

export const Answers = styled("ol")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gridAutoRows: 116,
  gap: 16,
  listStyle: "none",
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: 20,
    padding: "0 30px",
    border: `2px solid ${PANEL_BORDER}`,
    borderRadius: 14,
    backgroundColor: PANEL,
    fontSize: 34,
    fontWeight: 500,
    overflow: "hidden",
  },
  "& li::before": {
    content: "attr(data-key)",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#354b4e",
    fontSize: 28,
    fontWeight: 700,
  },
  // After the question closes each option is filled up to its share of the votes (--share).
  "&[data-reveal] li": {
    background: `linear-gradient(90deg, rgba(255,255,255,0.07) var(--share), transparent var(--share)), ${PANEL}`,
    opacity: 0.4,
  },
  "&[data-reveal] li > span": {
    marginLeft: "auto",
    fontFamily: fonts.heading,
    fontSize: 28,
    fontWeight: 800,
  },
  "&[data-reveal] li[data-correct]": {
    opacity: 1,
    borderColor: colors.lime,
    background: "linear-gradient(90deg, #41603a var(--share), #243d2b var(--share))",
  },
  "&[data-reveal] li[data-correct]::before": { backgroundColor: colors.lime, color: colors.ink },
  "&[data-reveal] li[data-correct] > span": { color: colors.lime },
});

// ───── top 5 ─────

export const TopBody = styled(Body)({
  top: 114,
  height: 562,
  alignItems: "center",
  "& > p": { alignSelf: "stretch" },
  "& h1": { alignSelf: "stretch", margin: "18px 0 58px" },
});

export const Rows = styled("ol")({
  display: "flex",
  flexDirection: "column",
  gap: 10,
  width: 780,
  listStyle: "none",
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: 18,
    height: 74,
    padding: "0 22px",
    border: "1px solid transparent",
    borderRadius: 12,
    backgroundColor: ROW,
    fontSize: 32,
    fontWeight: 600,
  },
  "& li:first-of-type": LEADER,
  "& li > span:first-of-type": { ...RANK, fontSize: 22 },
  "& li > span:last-of-type": {
    marginLeft: "auto",
    fontFamily: fonts.heading,
    fontWeight: 800,
    color: colors.white,
  },
});

// ───── basic game info, before the countdown ─────

export const Stadium = styled("p")({
  fontFamily: fonts.mono,
  fontSize: 18,
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: colors.lime,
});

export const Intro = styled(Body)({
  top: 174,
  gap: 20,
  "& h1": { fontSize: 132, lineHeight: 0.92, letterSpacing: "-0.045em" },
  "& h2": {
    fontFamily: fonts.heading,
    fontSize: 48,
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: "-0.03em",
  },
  "& hr": { width: "100%", height: 1, margin: "44px 0 20px", border: 0, backgroundColor: PANEL_BORDER },
  "& p:not(:first-of-type)": { fontSize: 40, fontWeight: 500, lineHeight: 1.25, color: "#ccd9d9" },
  "& p:last-of-type": { marginTop: -20 }, // the two lines read as one paragraph
});

// ───── right answer ─────

const TEAL = "#5fe3c0";

/** Replaces the timer ring once the question is closed. */
export const Check = styled("div")({
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  width: 140,
  height: 140,
  border: `4px solid ${TEAL}`,
  borderRadius: "50%",
  color: TEAL,
  fontSize: 72,
});

// ───── winner ─────

export const WinnerBody = styled(Body)({
  top: 150,
  height: 526,
  alignItems: "center",
  "& > p:first-of-type": { marginTop: 24 },
  "& h1": { marginTop: 56, fontSize: 58, textTransform: "uppercase" },
  "& h2": {
    marginTop: 30,
    maxWidth: "100%",
    fontFamily: fonts.heading,
    fontSize: 116,
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: "-0.06em",
    color: colors.lime,
    overflowWrap: "anywhere",
    textAlign: "center",
  },
  // Even two lines of this fit above the podium; two lines of the full size do not.
  "& h2[data-long]": { fontSize: 72 },
  "& > p:last-of-type": { marginTop: 48, fontSize: 32, color: colors.softOnDark, letterSpacing: 0, textTransform: "none", fontFamily: fonts.body },
});

export const Podium = styled("ol")({
  position: "absolute",
  bottom: 0,
  width: "100%",
  display: "flex",
  gap: 12,
  listStyle: "none",
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flex: 1,
    minWidth: 0,
    height: 64,
    padding: "0 12px",
    border: "1px solid transparent",
    borderRadius: 10,
    backgroundColor: ROW,
    fontSize: 18,
    fontWeight: 500,
  },
  "& li:first-of-type": LEADER,
  "& li > span:first-of-type": { ...RANK, fontSize: 14 },
  "& li > span:nth-of-type(2)": { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  "& li > span:last-of-type": { fontWeight: 800, color: colors.white },
});

// ───── sign-up call and ad ─────

export const Closing = styled(Body)({
  top: 170,
  bottom: 48,
  justifyContent: "space-between",
  "& h1": { fontSize: 80, lineHeight: 0.98 },
  "& h1 + p": { maxWidth: 800, marginTop: 20, fontSize: 30, lineHeight: 1.3, color: "#ccd9d9" },
  "& hr": { height: 1, margin: "0 0 28px", border: 0, backgroundColor: PANEL_BORDER },
  "& small": { fontSize: 18, color: colors.softOnDark },
  "& strong": {
    display: "block",
    marginTop: 14,
    fontFamily: fonts.heading,
    fontSize: 60,
    fontWeight: 800,
    letterSpacing: "-0.04em",
  },
});
