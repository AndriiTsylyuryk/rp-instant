import { randomInt } from "node:crypto";

/** Six digits: `PIN_FORMAT` (routes/play.ts) and `PIN_LENGTH` (web, lib/pin.ts) accept exactly this. */
export const JOIN_CODE_LENGTH = 6;

/** Digits only, so a phone shows its number pad; no leading zero, so the code is as long as it looks. */
export function generateJoinCode(): string {
  return String(randomInt(10 ** (JOIN_CODE_LENGTH - 1), 10 ** JOIN_CODE_LENGTH));
}
