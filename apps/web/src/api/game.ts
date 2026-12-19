import type {
  LeaderboardRow,
  Phase,
  PublicQuestion,
  Schedule,
} from "@rp/shared";
import { http } from "./http";

export type ServerPhase = Phase | "draft" | "ended";

/** What the game's socket pushes to every player and to the big screen (apps/api/src/live-games.ts). */
export type PublicState = {
  serverNow: number;
  phase: ServerPhase;
  nextBoundaryAt: number | null;
  players: number;
  question: PublicQuestion | null;
  /** The right answer and how many picked each option; only in the pause after the question. */
  reveal: {
    index: number;
    correctOption: number | null;
    counts: number[];
  } | null;
  top: LeaderboardRow[];
  game: {
    id: string;
    title: string;
    locale: "et" | "en";
    startsAt: number | null;
    joiningLocked: boolean;
    lobbyMinutes: number | null;
    schedule: Schedule | null;
    sponsor: { name: string | null; logoUrl: string | null } | null;
  };
};

/** A player's own result of the last round it answered. */
export type RoundResult = {
  index: number;
  option: number;
  isCorrect: boolean;
  points: number;
};

export type PlayStateResponse = PublicState & {
  me: { id: string; nickname: string; score: number; rank: number };
  last: RoundResult | null;
};

export async function lookupGame(code: string): Promise<{
  title: string;
  sponsor: PublicState["game"]["sponsor"];
}> {
  const { data } = await http.get<{
    title: string;
    sponsor: PublicState["game"]["sponsor"];
  }>("/game/lookup", { params: { code } });
  return data;
}

export type ScreenState = PublicState & {
  joinCode: string;
  homeTeam: string;
  opponent: string;
  stadium: string;
  /** When the game was ended, early or by the schedule; null while it runs. */
  endedAt: number | null;
  questionCount: number;
};

export async function skipLogin(): Promise<void> {
  await http.post("/play/skip-login");
}

export async function joinGame(code: string, nickname: string): Promise<void> {
  await http.post("/join", { code, nickname });
}
