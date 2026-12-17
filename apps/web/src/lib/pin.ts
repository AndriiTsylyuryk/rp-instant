/** What generateJoinCode in the API makes: six digits. */
export const PIN_LENGTH = 6;

/** Typed or pasted text as a PIN: "123-456" becomes "123456". */
export const cleanPin = (text: string) => text.replace(/\D/g, "").slice(0, PIN_LENGTH);
