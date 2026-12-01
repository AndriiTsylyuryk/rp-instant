const FIVE_MINUTES = 5 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, "0");

/** Epoch (ms) to a value for <input type="datetime-local"> (local time). */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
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
  return ms === null ? "" : new Date(ms).toLocaleString();
}
