const POCKETBASE_ID = /^[a-z0-9]{15}$/;

/**
 * Whose password-reset link this is. The token is only read here: PocketBase checks its signature
 * when the reset is confirmed, so trust the id only after that went through.
 */
export function resetTokenUserId(token: string): string | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"),
    );
    return payload?.type === "passwordReset" &&
      typeof payload.id === "string" &&
      POCKETBASE_ID.test(payload.id)
      ? payload.id
      : null;
  } catch {
    return null;
  }
}
