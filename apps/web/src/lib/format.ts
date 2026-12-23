import { dateLocale } from "../i18n";

// The dates and places below follow the chosen language; a component that shows them also reads `useT`,
// so it draws them again when the language changes.

export function formatDay(ms: number | null): string {
  return ms === null
    ? ""
    : new Date(ms).toLocaleDateString(dateLocale(), {
      day: "numeric",
      month: "short",
    });
}

/** A day as the parts of a date block: "Sat", "05", "Dec", the words in the chosen language. */
export function dayParts(ms: number): { weekday: string; day: string; month: string } {
  const date = new Date(ms);
  return {
    weekday: date.toLocaleDateString(dateLocale(), { weekday: "short" }),
    day: pad2(date.getDate()),
    month: date.toLocaleDateString(dateLocale(), { month: "short" }),
  };
}

/** "12 Sep", or with the weekday, in the chosen language; "—" when there is no date. */
export function dayLabel(ms: number | null, weekday = false): string {
  return ms === null
    ? "—"
    : new Date(ms).toLocaleDateString(dateLocale(), {
      weekday: weekday ? "short" : undefined,
      day: "2-digit",
      month: "short",
    });
}

/** "SK RoundPicks vs Flora"; the game's own title when a team is missing. */
export const gameName = (game: { homeTeam: string; opponent: string; title: string }): string =>
  game.homeTeam && game.opponent ? `${game.homeTeam} vs ${game.opponent}` : game.title;

export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letter = (word = "") => [...word][0] ?? "";
  const last = words.length > 1 ? words[words.length - 1] : "";
  return (letter(words[0]) + letter(last)).toUpperCase();
}

/** How long a quiz runs: 185000 -> "3 min", 40000 -> "40 s". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

const SUFFIX: Record<string, string> = {
  one: "st",
  two: "nd",
  few: "rd",
  other: "th",
};

/** 18 -> "18th", in Estonian "18.". */
export function ordinal(n: number | null): string {
  if (n === null) return "";
  if (dateLocale() === "et") return `${n}.`;
  return `${n}${SUFFIX[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
}

/** 5.14 -> "5.1", in Estonian "5,1". */
export const formatDecimal = (n: number, digits = 1): string =>
  n.toLocaleString(dateLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 1750 -> "1 750". */
export function formatPoints(n: number): string {
  return n.toLocaleString("en-US").replaceAll(",", " ");
}

/** 0 -> "A". */
export const optionLetter = (i: number): string => String.fromCharCode(65 + i);

/** 3 -> "03". */
export const pad2 = (n: number): string => String(n).padStart(2, "0");
