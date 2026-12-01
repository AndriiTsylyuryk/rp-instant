import { randomInt } from "node:crypto";

/** No look-alike characters (0/O, 1/I): players read the code from the big screen. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const JOIN_CODE_LENGTH = 6;

export function generateJoinCode(length: number = JOIN_CODE_LENGTH): string {
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}
