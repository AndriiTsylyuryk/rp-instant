import { createContext, useContext, useSyncExternalStore } from "react";
import { en, type Strings } from "./en";
import { et } from "./et";

export type { Strings } from "./en";
export type Lang = "en" | "et";

/** The toggle's two languages, each named in itself. */
export const LANGS: { lang: Lang; label: string; name: string }[] = [
  { lang: "en", label: "EN", name: "English" },
  { lang: "et", label: "ET", name: "Eesti" },
];

const STRINGS: Record<Lang, Strings> = { en, et };
const KEY = "rp.lang";

function saved(): Lang | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "en" || value === "et" ? value : null;
  } catch {
    return null; // storage is blocked: the browser's language
  }
}

/** Each person's own choice, the browser's language until they make one. */
let current: Lang = saved() ?? (navigator.language.toLowerCase().startsWith("et") ? "et" : "en");
document.documentElement.lang = current;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function setLang(next: Lang) {
  current = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // storage is blocked: the choice lasts until the page reloads
  }
  listeners.forEach((listener) => listener());
}

/** The big screen sets it: the whole venue reads the club's language, whatever this device chose. */
export const FixedLang = createContext<Lang | null>(null);

export function useLang(): Lang {
  const chosen = useSyncExternalStore(subscribe, () => current);
  return useContext(FixedLang) ?? chosen;
}

export const useT = (): Strings => STRINGS[useLang()];

/** For code outside components, such as an error message made when the error comes. */
export const strings = (): Strings => STRINGS[current];

/** A shared rule's message key (`RuleKey`) in the chosen language; another message (zod's own) as it is. */
export function ruleText(t: Strings, message: string | undefined): string | undefined {
  return message && ((t.validation as Record<string, string>)[message] ?? message);
}

/** Dates as the chosen language writes them; English as in the design ("Sat 21 Nov"). */
export const dateLocale = (): string => (current === "et" ? "et" : "en-GB");
