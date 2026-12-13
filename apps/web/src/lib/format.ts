export function formatDay(ms: number | null): string {
  return ms === null
    ? ""
    : new Date(ms).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      });
}

const SUFFIX: Record<string, string> = {
  one: "st",
  two: "nd",
  few: "rd",
  other: "th",
};

export function ordinal(n: number | null): string {
  return n === null
    ? ""
    : `${n}${SUFFIX[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
}

/** 1750 -> "1 750". */
export function formatPoints(n: number): string {
  return n.toLocaleString("en-US").replaceAll(",", " ");
}

/** 0 -> "A". */
export const optionLetter = (i: number): string => String.fromCharCode(65 + i);

/** 3 -> "03". */
export const pad2 = (n: number): string => String(n).padStart(2, "0");
