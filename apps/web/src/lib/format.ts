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
