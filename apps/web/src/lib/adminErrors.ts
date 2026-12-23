import { isApiError } from "../api/http";
import { strings } from "../i18n";

/** Error text for the manager cabinet, in the language chosen when the error comes. */
export function describeAdminError(err: unknown): string {
  const { codes, generic } = strings().admin.errors;
  const messages: Record<string, string> = codes;
  if (isApiError(err)) {
    if (messages[err.code]) return messages[err.code];
    if (err.status === 429) return codes.rate_limited;
  }
  return generic;
}
