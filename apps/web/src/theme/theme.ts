import { createTheme } from "@mui/material/styles";

/** Palette from the Figma file. */
export const colors = {
  ink: "#082227",
  inkSoft: "#3d5256",
  muted: "#6b7c7e",
  mutedOnDark: "#8fa3a5",
  /** Landing page: the darkest ink, and the greys and mint used on it. */
  inkDeep: "#061a1d",
  softOnDark: "#a9b9ba",
  faintOnDark: "#6f8a8d",
  mint: "#59d9b9",
  cream: "#f2efe9",
  white: "#fff",
  border: "#e4e3dc",
  /** Admin: dividers inside cards, the stronger outline, quiet icons, list rows and the AI accent. */
  line: "#ecebe6",
  borderStrong: "#d6d4cc",
  faint: "#a3aeb0",
  surface: "#f6f7f7",
  /** Admin: the hint inside an empty text box. */
  placeholder: "#8a9799",
  /** Admin Settings: the warm box of the password steps, the lock's badge, and a disabled button. */
  creamSoft: "#f7f5f0",
  tealMist: "#e6f2ef",
  disabledBg: "#ece9e2",
  disabledText: "#9aa5a6",
  violet: "#7a5af8",
  lime: "#c8f24d",
  teal: "#188079",
  tealDark: "#08525a",
  tealTint: "#eefaf6",
  /** Admin: the "starts automatically" pill, a step darker than the tint. */
  tealSoft: "#daf1e9",
  /** Admin: the outline of a chosen filter or page. */
  tealBorder: "#bfeedd",
  /** Admin: the totals row of a table, a shade off the white card. */
  surfaceSoft: "#fbfbfa",
  /** Admin: the latest game's bar in the players chart; the others are `tealBorder`. */
  tealBar: "#1f9293",
  /** Clubs page: the players line of the hero chart. */
  tealBright: "#34b2a6",
  /** Small text on an `ink` card. */
  mutedOnInk: "#c5d2d3",
  /** The yellow "Promo" / "Warm-up" badge: its fill, outline and text. */
  promoTint: "#fbf3dc",
  promoLine: "#f0dc9c",
  promoInk: "#a47b00",
  /** Fan screens: a teal link on a white card, and the faint outline of such a card. */
  tealLink: "#0e7d88",
  ringSoft: "#0822270a",
  red: "#d4483c",
  redTint: "#feedeb",
  redBorder: "#f5b9b0",
  green: "#1a8f63",
  greenTint: "#eaf4ee",
  greenBorder: "#add2be",
};

export const fonts = {
  body: "'Geist Variable', system-ui, sans-serif",
  heading: "'Google Sans Flex Variable', system-ui, sans-serif",
  mono: "'DM Mono', ui-monospace, monospace",
};

/** Widest content (1132px) plus the desktop side padding. */
const CONTAINER_MAX_WIDTH = 1212;

// Mobile first: base styles are for phones, wider screens only add `up(...)`.
const { breakpoints } = createTheme();

const heading = { fontFamily: fonts.heading, fontWeight: 700 };

/** The status banner of the fan screens. */
const alert = (
  severity: "error" | "success",
  color: string,
  background: string,
  border: string,
) => ({
  props: { severity, variant: "standard" as const },
  style: {
    alignItems: "center",
    padding: "6px 16px",
    borderRadius: 12,
    border: `1px solid ${border}`,
    backgroundColor: background,
    color,
    fontSize: "0.9375rem",
    fontWeight: 600,
  },
});

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: colors.teal, dark: colors.tealDark, light: colors.tealTint },
    error: { main: colors.red },
    text: { primary: colors.ink, secondary: colors.muted },
    background: { default: colors.cream, paper: colors.white },
    divider: colors.border,
  },
  typography: {
    fontFamily: fonts.body,
    h1: {
      ...heading,
      fontSize: "1.75rem",
      lineHeight: 1.05,
      [breakpoints.up("md")]: { fontSize: "2.25rem" },
    },
    h2: {
      ...heading,
      fontSize: "1.25rem",
      lineHeight: 1.2,
      [breakpoints.up("md")]: { fontSize: "1.5rem" },
    },
    overline: {
      fontFamily: fonts.mono,
      fontSize: "0.6875rem",
      lineHeight: 1.5,
      letterSpacing: "0.16em",
    },
    button: { fontWeight: 600, textTransform: "none" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (t) => ({
        // Used by styles/scaffold.css; delete together with that file.
        ":root": {
          "--bg": colors.white,
          "--border": colors.border,
          "--code-bg": colors.cream,
          "--accent": colors.teal,
          "--text-h": colors.ink,
        },
        h1: t.typography.h1,
        h2: t.typography.h2,
      }),
    },
    // <Container> is the one page container; headers stay full width around it.
    MuiContainer: {
      defaultProps: { maxWidth: false },
      styleOverrides: {
        root: ({ theme: t, ownerState }) => ({
          paddingLeft: 16,
          paddingRight: 16,
          [t.breakpoints.up("sm")]: { paddingLeft: 24, paddingRight: 24 },
          [t.breakpoints.up("md")]: { paddingLeft: 40, paddingRight: 40 },
          ...(ownerState.maxWidth === false && {
            maxWidth: CONTAINER_MAX_WIDTH,
          }),
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true, size: "large" },
      styleOverrides: {
        root: {
          borderRadius: 8,
          "&.Mui-focusVisible": {
            outline: `2px solid ${colors.teal}`,
            outlineOffset: 2,
          },
          variants: [
            {
              props: { size: "large" },
              style: {
                minHeight: 50,
                paddingLeft: 24,
                paddingRight: 24,
                fontSize: "1.0625rem",
                letterSpacing: "-0.005em",
              },
            },
            {
              props: { variant: "contained", color: "primary" },
              style: {
                backgroundImage: `linear-gradient(to right, ${colors.tealDark}, ${colors.teal})`,
                "&:hover": { filter: "brightness(1.1)" },
                "&.Mui-disabled": { backgroundImage: "none" },
              },
            },
            {
              props: { variant: "outlined", color: "primary" },
              style: {
                color: colors.ink,
                backgroundColor: colors.white,
                borderColor: colors.border,
              },
            },
          ],
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          variants: [
            alert("error", colors.red, colors.redTint, colors.redBorder),
            alert("success", colors.green, colors.greenTint, colors.greenBorder),
          ],
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, backgroundColor: colors.white },
        notchedOutline: { borderColor: colors.border },
      },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: 16 } },
    },
  },
});
