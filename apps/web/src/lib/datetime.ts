import { dateLocale } from "../i18n";
import { pad2 } from "./format";

const FIVE_MINUTES = 5 * 60 * 1000;

/** Epoch (ms) to a value for <input type="datetime-local"> (local time). */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return (
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  );
}

/** A value of <input type="datetime-local"> to epoch (ms). */
export function fromLocalInput(value: string): number {
  return new Date(value).getTime();
}

/** Default: one hour from now, rounded to 5 minutes. */
export function defaultStart(): number {
  return Math.ceil((Date.now() + 60 * 60 * 1000) / FIVE_MINUTES) * FIVE_MINUTES;
}

export function formatDateTime(ms: number | null): string {
  return ms === null ? "" : new Date(ms).toLocaleString(dateLocale());
}

/** The time of day only, as the chosen language writes it: "20:45". */
export function formatTime(ms: number): string {
  return new Date(ms).toLocaleTimeString(dateLocale(), { hour: "2-digit", minute: "2-digit" });
}
