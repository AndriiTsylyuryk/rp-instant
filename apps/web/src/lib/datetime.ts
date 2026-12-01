const FIVE_MINUTES = 5 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, "0");

/** epoch (мс) у значення для <input type="datetime-local"> (локальний час). */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

/** Значення <input type="datetime-local"> у epoch (мс). */
export function fromLocalInput(value: string): number {
  return new Date(value).getTime();
}

/** За замовчуванням: за годину від зараз, округлено до 5 хвилин. */
export function defaultStart(): number {
  return Math.ceil((Date.now() + 60 * 60 * 1000) / FIVE_MINUTES) * FIVE_MINUTES;
}

export function formatDateTime(ms: number | null): string {
  return ms === null ? "" : new Date(ms).toLocaleString();
}
