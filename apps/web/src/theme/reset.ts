/**
 * Removes the browser's default styles. `:where()` has zero specificity, so
 * any component, theme or MUI style wins over the reset.
 */
export const reset = {
  ":where(*, *::before, *::after)": {
    boxSizing: "border-box",
    margin: 0,
    padding: 0,
  },
  ":where(dialog)": { margin: "auto" },
  ":where(ul, ol)": { listStyle: "none" },
  ":where(a)": { color: "inherit", textDecoration: "none" },
  ":where(h1, h2, h3, h4, h5, h6)": {
    fontSize: "inherit",
    fontWeight: "inherit",
  },
  ":where(button, input, select, textarea)": {
    font: "inherit",
    color: "inherit",
    letterSpacing: "inherit",
    background: "none",
    border: 0,
  },
  ":where(button)": { cursor: "pointer" },
  ":where(button:disabled)": { cursor: "default" },
  ":where(textarea)": { resize: "vertical" },
  ":where(img, picture, video, canvas)": { display: "block", maxWidth: "100%" },
  ":where(table)": { borderCollapse: "collapse", borderSpacing: 0 },
  ":where(fieldset, iframe)": { border: 0 },
} as const;
