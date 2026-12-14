# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Real-time quiz game ("rp-instant"). npm workspaces monorepo, Node 22 (`.nvmrc`), ESM + TypeScript throughout:

- `packages/shared` (`@rp/shared`) — pure logic used by both sides: game schedule, phase computation, scoring, constants/types. **Must be built (`tsc`) before the API/web can consume it.**
- `apps/api` (`@rp/api`) — Fastify 5 API; talks to PocketBase via the superuser SDK.
- `apps/web` — React 19 + Vite + react-router SPA (player, big-screen, admin views).
- `pocketbase/` — PocketBase Dockerfile + `pb_migrations/` (schema is defined by migrations, mounted into the container).
- `load/` — k6 load tests (see `load/README.md`; 2000-VU scenarios, written for PowerShell).

## Commands

Run from repo root unless noted.

```bash
npm run pb:up / pb:down      # PocketBase via docker compose (127.0.0.1:8090); needs PB_VERSION env
npm run dev:api              # tsx watch, reads ../../.env if present (default :3000)
npm run dev:web              # vite; proxies /api -> :3000 and /pb -> :8090
npm run build                # shared -> api -> web, in that order
npm test                     # vitest in every workspace that has tests
npm run test:live -w @rp/api # integration tests against a throwaway PocketBase (docker-compose.test.yml, port 8091) and the production Caddyfile (port 8092); KEEP_PB=1 keeps the containers
npm run lint -w web          # eslint (web only)
npm run seed:load            # create a load-test game + load/game.js
npm run load:test            # k6 run load/match.js
```

Single test: `npx vitest run test/state.test.ts -w @rp/api` (or `-w @rp/shared`); add `-t "name"` to filter.

The pre-commit hook (`.husky/pre-commit`) runs `npm test`.

After editing `packages/shared/src`, rebuild it (`npm run build -w @rp/shared`, or `npm run dev -w @rp/shared` for `tsc -w`) or the API/web will see stale output.

### Environment

The API throws on startup without `PB_SUPERUSER_EMAIL` and `PB_SUPERUSER_PASSWORD`. Other vars: `PB_URL` (default `http://127.0.0.1:8090`), `PORT`, `HOST`, `TRUST_PROXY_HOPS` (reverse proxies in front of the API, default 1; drives `req.ip` and therefore rate limits), `GOOGLE_CLIENT_ID`, `SIGNUP_TOKEN_SECRET`, `WEB_ORIGIN`, `GEMINI_API_KEY` (AI question drafts; without it the endpoint answers 503 `ai_unavailable`), `GEMINI_MODEL` (default `gemini-3.5-flash-lite`; the 2.5 models answer 404 for new keys). Put them in a root `.env` (gitignored).

## Architecture

**Time-driven game state, no websockets.** A game's whole timeline is precomputed into a `Schedule` (`buildSchedule` in `packages/shared/src/schedule.ts`: per-question `opensAt/closesAt/pauseEndsAt` offsets from `startsAt`). The current phase is a pure function of `now - startsAt` (`getPhaseAt` in shared, wrapped by `computeState` in `apps/api/src/state.ts`). Clients **poll** `GET /api/play/state` (`apps/web/src/hooks/usePolling.ts`, `useGameState.ts`) and use `nextBoundaryAt` / `client-schedule` / `client-phase` helpers to schedule the next poll adaptively instead of at a fixed rate. Because shared code runs on both server and client, schedule/phase changes must stay consistent on both sides. A pause (`PAUSE_MS`) is `REVEAL_MS` (10 s) + `TOP_MS` (8 s); the pause after the last question is `REVEAL_MS` only, because the winner follows. The phones stay on one answer screen for the whole pause. The big screen's steps (right answer with the share of each option, top 5, then after the game the winner for `WINNER_MS`, the sign-up call for `KEEP_POINTS_MS`, and the ad until the screen is closed) have no phase of their own: `screenStepAt` (shared) works them out from the schedule and the server clock, `useGameState` wakes at each step end (`wakeAt`). Answers are still being written for seconds after a question closes (they queue on a busy server), so the counts behind the right-answer percentages are cached for 2 s only (`reveal-cache`) and the screen asks again every `PAUSE_POLL_MS` (2 s) while a pause lasts (`screenPollDelay`), which also keeps its top 5 fresh. Games published before this keep their saved 8 s pause, which is all answer and no top 5. When the manager ends a game early (`POST /admin/games/:id/end`), `/screen/state` sends `endedAt` and `screenStepAt` starts the winner then (the earlier of it and the schedule's end), not the schedule's old timeline.

**Aggressive in-memory caching in the API** (built for ~2000 concurrent players polling every second; PocketBase is the bottleneck being protected). Each `*-cache.ts` (`game-cache`, `questions-cache`, `reveal-cache`, `leaderboard-cache`, `session-cache`, `player-count`) is a module-level `Map` with short TTLs, negative caching, in-flight request de-duplication, and a max-entry cap. State lives in the process, so the API is effectively single-instance. `game-registry.ts` tracks when each game's results window (`GUEST_RESULTS_TTL_MS`, 24h after end) expires, and `cache-sweep.ts` (60s interval) evicts caches and calls `releaseGame` in `transitions.ts`. When adding a new cache, register it with the sweep and give it a size cap.

**Layering in `apps/api/src`:** `routes/` (play, auth, account) -> domain modules (`state`, `transitions`, `*-cache`, `game-lifecycle`) -> `repo/` (the only code that touches PocketBase; `repo/pb.ts` holds the authenticated superuser client with de-duplicated re-auth via `withPb`). Errors go through `errors.ts` (`registerErrorHandler`); the web side maps them in `apps/web/src/lib/errorMessages.ts` and `api/http.ts` (`isApiError`).

**Auth:** two kinds of identity — guests (join by game PIN + nickname, cookie session) and registered users (email/password via PocketBase, plus Google sign-in). Server-side opaque session tokens are stored hashed (`auth/session-store.ts`, 14-day TTL, in-memory cache over the `repo/auth-sessions` table); `auth/guards.ts` and `auth/viewer.ts` resolve the current viewer and role, `auth/rate-limit.ts` protects auth endpoints, `auth/signup-token.ts` handles email-verified signup. Web side: `auth/AuthProvider` + `RequireRole` gate the `admin` / `player` / `screen` layouts.

**Manager admin API** (`routes/admin.ts`, `repo/admin-games.ts`, `repo/question-bank.ts`, `repo/clubs.ts`, validation in `admin/`): everything is scoped to the club from the server session (`req.auth.profile.clubId`), never from client input; a foreign game or bank item answers 404 like a missing one. Writes that can overlap (autosave of questions, publish) go through `withGameLock` (`admin/game-lock.ts`, per-game, in-process). Multi-row writes (saving a game's questions, bumping bank counters) use one atomic PocketBase batch (`pb.createBatch()`); the batch API is switched on by migration `1795700000_enable_batch_api.js` and limited to 50 requests, so don't loop over rows with one request each. AI drafts (`POST /admin/ai/questions`, `admin/gemini.ts`) ask about the club's `sport` in general, in the club's locale, without web search (search needs a paid Gemini plan: the free tier answers 429); nothing is saved until the manager adds the drafts. Fans tab (`GET /admin/fans`, `/admin/fans/:id`) reads `fan_club_stats`, one row per (fan, club) with all-time games/points/best finish (PocketBase has no GROUP BY); `repo/fan-stats.ts` recomputes a row from `participants` when a game ends (`endGame`) and when a guest links an account after the game ended, so repeating it is harmless. Analytics tab (`GET /admin/analytics`, `/admin/analytics/games/:id/questions`) reads `game_stats`, one row per ended game with played/signed-up/right totals and per-question counts, saved by `repo/analytics.ts` in `endGame` (sign-ups are refreshed when a guest links an account later); games that ended before that migration have no row. Questions are editable only while the game is `draft` (`PUT /questions` answers 409 `game_locked` after publish). A game has no venue of its own: the club's (`clubs.stadium`, set in Settings) is read with the game through the `club` relation (`expand: "club"` in `repo/games.ts`), so a change in Settings reaches the big screen within the game cache TTL; the old `games.stadium` column is no longer read or written. A game's `startsAt` is when the quiz begins; the visible countdown is the `COUNTDOWN_MS` (3 min) before it, so a manager who picks "countdown starts at 20:45" stores `startsAt` 20:48. A manager can start a game by hand instead: it is saved with `games.manual_start = true` and the repos (`repo/games.ts`, `repo/admin-games.ts`) read it as `startsAt = null`, the engine's sign of "waits for start-now" (the big screen shows basic game info until the countdown begins). Its `starts_at` column holds only the planned day (the wizard sends noon), so every game has a date and the placeholder is never read as a start time; `start-now` (`moveStartsAt`) writes the real start and clears the flag, and anything else that writes a real `starts_at` must do the same. PocketBase applies a new migration only when it starts, and silently drops a field it does not know, so while `games.manual_start` is missing the API refuses to save the flag (`assertManualStartColumn`) instead of saving a manual game as one that starts at its planned day: restart PocketBase after a deploy that adds a migration. The games list (`GET /admin/games`, `admin/game-order.ts`) puts the games still to be played first, nearest date first, then the finished ones, newest first. It reads every game of the club on each call and orders them in memory (a `shortcut:` in `listClubGames`): fine for tens of games a season, but every page click re-reads them all, so switch to two paged queries (unfinished by `starts_at` ascending, finished descending) for a club with thousands. Players cannot look up or join a lobby game until its countdown begins (`hasCountdownStarted` in shared; `403 not_open_yet`), so a game can be edited (details and questions, rebuilding its schedule) and deleted until then; edit, delete and `start-now` share one per-game lock (`withGameLock`) and re-check inside it. `start-now` starts the countdown now (`startsAt` = now + 3 min) when it has not begun, and during the countdown skips to `START_NOW_DELAY_MS` (35 s) ahead, not to now, because lobby clients poll every ~30 s and must all see the change before it begins.

**Data model** lives in `pocketbase/pb_migrations/` (clubs, managers, fans, games, quizzes, quiz_questions, question_bank, participants, ...). Change the schema by adding a migration, not by editing existing ones.

## Notes

- Rate limits (`auth/rate-limit.ts`) are in-memory and per IP. A whole venue can share one IP, so limits on `/join`, `/game/lookup` and `/screen/state` are deliberately high (they only stop scripts). Don't tighten them without thinking about 2000 players behind one NAT.
- Log through `apps/api/src/logger.ts` (pino, passed to Fastify as `loggerInstance`; silent when `NODE_ENV=test`), not `console`. Its `req` serializer drops the query string (it carries the PIN and the screen token); don't log full URLs.
- Answers are scored by the time Caddy received them (`X-Received-At`, set in `deploy/Caddyfile`, trusted only up to 5 s old), not when the handler runs: on a busy CPU requests queue for seconds. In production Fastify does not log every request (`disableRequestLogging`), only errors.
- Background failures (score bump, status reconcile) are logged with `logger.error` and not thrown; a failed score bump falls back to `recomputeScore` from the answers table.

- `README.md` is empty; `load/README.md` (Ukrainian) documents the load-test workflow. Don't start k6 within 1–2 min of seeding a game (VUs may miss the lobby); raise `LOAD_LEAD_SECONDS` if needed.
- `load/game.js`, `load/results.json`, `load/poll.json` are generated and gitignored.
- Web forms use `react-hook-form` with `zodResolver`; field rules (question, nickname, game details) live in `packages/shared/src` (`question-schema.ts`, `form-schemas.ts`) and the API validates with the same schemas. Admin tables use MUI `DataGrid` in server mode (`AdminFans.tsx`, `AdminGames.tsx`); admin routes are lazy, so DataGrid and charts load only there. Modals use `react-modal` (`components/Modal.tsx`). RHF mishandles numeric radio values, so the correct-answer radio is controlled via `watch`/`setValue`.
- Web styling: MUI theme in `apps/web/src/theme/theme.ts` (colors, fonts, page `Container`); component styles go in a `Component.styles.ts` next to the component using MUI `styled`, mobile first (only `theme.breakpoints.up`). `styles/scaffold.css` is legacy being migrated away: don't add to it.
