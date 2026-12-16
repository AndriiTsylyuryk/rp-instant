import { isApiError } from "../api/http";

const MESSAGES: Record<string, string> = {
  no_questions: "Add at least one question.",
  start_in_past:
    "The start time is in the past. Go back to step 1 and pick a later time.",
  game_locked: "This game can no longer be edited.",
  already_published: "This game is already published.",
  code_unavailable: "Could not generate a free PIN. Please try again.",
  already_started: "The game has already started.",
  not_in_lobby: "The game can only be started early while it is in the lobby.",
  not_running: "Only a game that is open or running can be ended.",
  not_found: "Not found.",
  forbidden: "You do not have access to this.",
  no_club: "Your account is not linked to a club.",
  bad_request: "Please check the entered data.",
  rate_limited: "Too many requests. Try again in a minute.",
  email_failed: "Could not send the email. Try again later.",
  sport_required: "Choose your club's sport in Settings first.",
  ai_unavailable: "AI drafting is not configured on the server.",
  ai_rate_limited: "The AI service is busy. Try again in a minute.",
  ai_timeout: "The AI service took too long. Try again.",
  ai_bad_response: "The AI returned no usable questions. Try again.",
  network: "No connection to the server.",
};

/** Error text for the manager cabinet. */
export function describeAdminError(err: unknown): string {
  if (isApiError(err)) {
    if (MESSAGES[err.code]) return MESSAGES[err.code];
    if (err.status === 429) return MESSAGES.rate_limited;
  }
  return "Something went wrong.";
}
