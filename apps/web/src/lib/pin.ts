/** What generateJoinCode in the API makes: six letters and digits. */
export const PIN_LENGTH = 6;

/** Typed or pasted text as a PIN: "abc-123" becomes "ABC123". */
export const cleanPin = (text: string) =>
  text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, PIN_LENGTH);
