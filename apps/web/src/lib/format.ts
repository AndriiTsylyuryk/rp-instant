export function formatDay(ms: number | null): string {
  return ms === null
    ? ""
    : new Date(ms).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
    });
}

/** A day as the parts of a date block: "Sat", "05", "Dec", the words in the browser's language. */
export function dayParts(ms: number): { weekday: string; day: string; month: string } {
  const date = new Date(ms);
  return {
    weekday: date.toLocaleDateString(undefined, { weekday: "short" }),
    day: pad2(date.getDate()),
    month: date.toLocaleDateString(undefined, { month: "short" }),
  };
}

/** "12 Sep", or with the weekday, in the browser's language; "—" when there is no date. */
export function dayLabel(ms: number | null, weekday = false): string {
  return ms === null
    ? "—"
    : new Date(ms).toLocaleDateString(undefined, {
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
