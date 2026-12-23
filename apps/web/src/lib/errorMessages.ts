import { isApiError } from "../api/http";
import { strings } from "../i18n";

/** The text of an API error code, in the language chosen when the error comes. */
function describeError(err: unknown, messages: Record<string, string>, fallback: string): string {
  return isApiError(err) ? (messages[err.code] ?? fallback) : fallback;
}

export function describeAuthError(err: unknown): string {
  const e = strings().errors;
  const fallback = err instanceof Error && err.message ? err.message : e.generic;
  return describeError(err, { ...e.common, ...e.auth }, fallback);
}

export function describeJoinError(err: unknown): string {
  const e = strings().errors;
  if (isApiError(err) && err.status === 429) return e.join.rate_limited;
  return describeError(err, { ...e.common, ...e.join }, e.joinFailed);
}

export function describeAnswerError(err: unknown): string {
  const e = strings().errors;
  return describeError(err, { ...e.common, ...e.answer }, e.answerFailed);
}

export function describeAccountError(err: unknown): string {
  const e = strings().errors;
  return describeError(err, { ...e.common, ...e.account }, e.generic);
}

export function describeNicknameError(err: unknown): string {
  const e = strings().errors;
  return describeError(err, { ...e.common, ...e.account, ...e.nickname }, e.generic);
}
