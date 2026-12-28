import { MAX_GAME_QUESTIONS } from "@rp/shared";
import type { LeaderboardRow, Locale, Sport } from "@rp/shared";

export const MAX_QUESTIONS = MAX_GAME_QUESTIONS;
import { http } from "./http";

/* Types match apps/api/src/repo/admin-games.ts and question-bank.ts. */

export type GameStatus = "draft" | "lobby" | "live" | "ended" | "cancelled";
export type Topic = "club" | "history" | "players" | "opponents";
export type Origin = "manual" | "ai" | "saved_from_game";

export const TOPICS: Topic[] = ["club", "history", "players", "opponents"];
export const DEFAULT_QUESTIONS = 10;

/** A question in the wizard form. origin is client-only (not sent to the server). */
export type QuestionDraft = {
  text: string;
  options: string[];
  correctOption: number;
  bankId?: string | null;
  origin?: Origin;
};

/** A saved promo question (apps/api/src/repo/admin-games.ts). */
export type AdminPromo = {
  id: string;
  text: string;
  options: string[];
  sponsorName: string;
  logoUrl: string | null;
};

/**
 * A promo as the wizard sends it: `id` for a saved one; `logo` left out keeps its logo,
 * null removes it, and a new file goes as base64.
 */
export type PromoSave = {
  id?: string;
  text: string;
  options: string[];
  sponsorName: string;
  logo?: { type: string; data: string } | null;
};

export type AdminQuestion = {
  id: string;
  position: number;
  text: string;
  options: string[];
  correctOption: number;
  bankId: string | null;
};

export type AdminGame = {
  id: string;
  clubId: string;
  title: string;
  homeTeam: string;
  opponent: string;
  status: GameStatus;
  code: string;
  /** When the game starts; null while the manager has yet to start it by hand. */
  startsAt: number | null;
  /** The day the game is planned for (noon, for a manual game). For display and order only. */
  date: number;
  screenToken: string;
  finalTop: LeaderboardRow[] | null;
  endedAt: number | null;
  /** People in the arena, typed in by the manager after the game; null until then. */
  attendance: number | null;
};

export type AdminGameSummary = Pick<
  AdminGame,
  | "id"
  | "title"
  | "homeTeam"
  | "opponent"
  | "status"
  | "code"
  | "startsAt"
  | "date"
  | "screenToken"
> & {
  /** Null for a draft: its schedule is built when it is published. */
  questionCount: number | null;
  /** How long the quiz itself runs; null for a draft. */
  durationMs: number | null;
  /** Players of an ended game; null for the rest and for games that ended before game_stats. */
  played: number | null;
};

export type Page<T> = {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
};

export type BankItem = {
  id: string;
  topic: Topic | null;
  text: string;
  options: string[];
  correctOption: number;
  origin: Origin;
  usedCount: number;
  lastUsedAt: number | null;
  createdAt: number;
};

export type Club = {
  id: string;
  name: string;
  stadium: string;
  locale: Locale;
  sport: Sport | "";
};

export type GameFields = {
  title: string;
  homeTeam: string;
  opponent: string;
  startsAt: number;
  /** The manager starts it by hand: `startsAt` is then only the planned day. */
  manual: boolean;
};

/* ───────── club ───────── */

export async function getClub(): Promise<Club> {
  const { data } = await http.get<{ club: Club }>("/admin/club");
  return data.club;
}

export async function updateClub(
  patch: Partial<Omit<Club, "id" | "sport">> & { sport?: Sport },
): Promise<Club> {
  const { data } = await http.patch<{ club: Club }>("/admin/club", patch);
  return data.club;
}

/** Emails the signed-in manager a link to set a new password: the only way to change it. */
export async function sendPasswordLink(): Promise<void> {
  await http.post("/admin/password/reset-link");
}

/* ───────── games ───────── */

export type GamesOverview = {
  /** Every game still to be played, the nearest day first. */
  upcoming: AdminGameSummary[];
  /** The latest finished games, the newest first. */
  previous: AdminGameSummary[];
  /** All the finished games; `previous` holds only the latest few. */
  previousTotal: number;
};

export async function listGames(): Promise<GamesOverview> {
  const { data } = await http.get<GamesOverview>("/admin/games");
  return data;
}

export type GameStats = {
  played: number;
  newSignups: number;
  anonymous: number;
  returningFans: number;
  correctAnswers: number;
  winnerCorrect: number | null;
};

export async function getGame(id: string): Promise<{
  game: AdminGame;
  questions: AdminQuestion[];
  promos: AdminPromo[];
  stats: GameStats | null;
}> {
  const { data } = await http.get<{
    game: AdminGame;
    questions: AdminQuestion[];
    promos: AdminPromo[];
    stats: GameStats | null;
  }>(`/admin/games/${id}`);
  return data;
}

/** Saves the game's whole list of promos; answers with them as saved. */
export async function savePromos(id: string, promos: PromoSave[]): Promise<AdminPromo[]> {
  const { data } = await http.put<{ promos: AdminPromo[] }>(`/admin/games/${id}/promos`, {
    promos,
  });
  return data.promos;
}

export async function createGame(fields: GameFields): Promise<AdminGame> {
  const { data } = await http.post<{ game: AdminGame }>("/admin/games", fields);
  return data.game;
}

export async function updateGame(
  id: string,
  patch: Partial<GameFields>,
): Promise<AdminGame> {
  const { data } = await http.patch<{ game: AdminGame }>(
    `/admin/games/${id}`,
    patch,
  );
  return data.game;
}

export async function saveQuestions(
  id: string,
  questions: QuestionDraft[],
): Promise<AdminQuestion[]> {
  const { data } = await http.put<{ questions: AdminQuestion[] }>(
    `/admin/games/${id}/questions`,
    {
      questions: questions.map((q) => ({
        text: q.text,
        options: q.options,
        correctOption: q.correctOption,
        bankId: q.bankId ?? null,
      })),
    },
  );
  return data.questions;
}

export async function publishGame(
  id: string,
): Promise<{ code: string; screenToken: string }> {
  const { data } = await http.post<{ code: string; screenToken: string }>(
    `/admin/games/${id}/publish`,
  );
  return data;
}

export async function deleteGame(id: string): Promise<void> {
  await http.delete(`/admin/games/${id}`);
}

export async function startGameNow(id: string): Promise<void> {
  await http.post(`/admin/games/${id}/start-now`);
}

export async function endGame(id: string): Promise<void> {
  await http.post(`/admin/games/${id}/end`);
}

export async function setAttendance(id: string, attendance: number): Promise<void> {
  await http.put(`/admin/games/${id}/attendance`, { attendance });
}

/* ───────── question bank ───────── */

export async function listBank(params: {
  page: number;
  perPage?: number;
  topic?: Topic;
  q?: string;
}): Promise<Page<BankItem>> {
  const { data } = await http.get<Page<BankItem>>("/admin/bank", { params });
  return data;
}

export async function createBankItem(input: {
  topic: Topic;
  text: string;
  options: string[];
  correctOption: number;
  origin: Origin;
}): Promise<BankItem> {
  const { data } = await http.post<{ item: BankItem }>("/admin/bank", input);
  return data.item;
}

export async function updateBankItem(
  id: string,
  patch: {
    topic?: Topic;
    text?: string;
    options?: string[];
    correctOption?: number;
  },
): Promise<BankItem> {
  const { data } = await http.patch<{ item: BankItem }>(
    `/admin/bank/${id}`,
    patch,
  );
  return data.item;
}

export async function archiveBankItem(id: string): Promise<void> {
  await http.delete(`/admin/bank/${id}`);
}

export type AiQuestion = Pick<QuestionDraft, "text" | "options" | "correctOption">;

export async function aiDraftQuestions(input: {
  count: number;
  avoid: string[];
}): Promise<AiQuestion[]> {
  const { data } = await http.post<{ questions: AiQuestion[] }>(
    "/admin/ai/questions",
    input,
    { timeout: 30_000 },
  );
  return data.questions;
}

export type FanFilter = "everyone" | "regulars" | "last";
export type FanSort =
  | "points"
  | "games"
  | "best_finish"
  | "first_played_at"
  | "last_played_at";

export type FanListItem = {
  id: string;
  nickname: string;
  joinedAt: number | null;
  lastPlayedAt: number | null;
  games: number;
  points: number;
  bestFinish: number | null;
};

export type FanGameRow = {
  gameId: string;
  opponent: string;
  playedAt: number | null;
  right: number;
  questions: number;
  points: number;
  finish: number | null;
  players: number | null;
};

export type FanDetail = {
  fan: {
    id: string;
    nickname: string;
    joinedAt: number | null;
    games: number;
    points: number;
    rank: number;
    right: number;
    questions: number;
  };
  games: FanGameRow[];
};

export async function listFans(params: {
  page: number;
  perPage: number;
  filter: FanFilter;
  q?: string;
  sort: FanSort;
  order: "asc" | "desc";
}): Promise<Page<FanListItem>> {
  const { data } = await http.get<Page<FanListItem>>("/admin/fans", { params });
  return data;
}

export async function getFan(id: string): Promise<FanDetail> {
  const { data } = await http.get<FanDetail>(`/admin/fans/${id}`);
  return data;
}

export type AnalyticsGame = {
  gameId: string;
  opponent: string;
  startsAt: number | null;
  played: number;
  signedUp: number;
  rightTotal: number;
  questionCount: number;
  attendance: number | null;
};

export type Analytics = {
  games: AnalyticsGame[];
  truncated: boolean;
  cameBack: number;
};

export type QuestionStat = {
  position: number;
  text: string;
  answered: number;
  right: number;
};

/** How the answers to a promo split: `counts[i]` players picked `options[i]`. */
export type PromoStat = {
  text: string;
  sponsorName: string;
  options: string[];
  counts: number[];
};

export async function getAnalytics(range: {
  from: number;
  to: number;
}): Promise<Analytics> {
  const { data } = await http.get<Analytics>("/admin/analytics", {
    params: range,
  });
  return data;
}

export async function getGameQuestions(
  gameId: string,
): Promise<{ questions: QuestionStat[]; promos: PromoStat[] }> {
  const { data } = await http.get<{ questions: QuestionStat[]; promos: PromoStat[] }>(
    `/admin/analytics/games/${gameId}/questions`,
  );
  return data;
}
