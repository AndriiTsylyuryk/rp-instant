export type Schedule = {
  version: 1;
  questionCount: number;
  questions: Array<{
    index: number;
    kind: "quiz" | "promo";
    opensAt: number;
    closesAt: number;
    pauseEndsAt: number;
  }>;
  endsAt: number;
};

export type Phase =
  | { type: "lobby" }
  | { type: "question"; index: number }
  | { type: "pause"; index: number }
  | { type: "final" };

/** Who presents a promo question; `name` may be empty when only the logo is given. */
export type Sponsor = { name: string; logoUrl: string | null };

export type PublicQuestion = {
  index: number;
  kind: "quiz" | "promo";
  text: string;
  options: string[];
  doublePoints: boolean;
  /** Only a promo has one, and only when the manager gave a name or a logo. */
  sponsor: Sponsor | null;
};

export type AnswerResult = {
  isCorrect: boolean;
  points: number;
  total: number;
};

export type Reveal = { index: number; correctOption: number; counts: number[] };
export type LeaderboardRow = { rank: number; nickname: string; score: number };
export type PlayState = {
  nickname: string;
  score: number;
  rank: number;
  answered: Array<{
    index: number;
    option: number;
    isCorrect: boolean;
    points: number;
  }>;
};

export type Me = {
  fan: { id: string; nickname: string; email: string } | null;
  manager: {
    id: string;
    name: string;
    club: { id: string; name: string | null };
  } | null;
};

export type AuthCollection = "fans" | "managers";

export type AuthSessionRequest = {
  collection: AuthCollection;
  token: string;
};

export type ViewerParticipant = {
  nickname: string;
  gameCode: string | null;
  gameStatus: "lobby" | "live" | "ended";
  hasAccount: boolean;
};

export type Viewer =
  | { kind: "anonymous" }
  | { kind: "guest"; participant: ViewerParticipant }
  | {
      kind: "fan";
      fan: { id: string; nickname: string; email: string };
      participant: ViewerParticipant | null;
    }
  | {
      kind: "manager";
      manager: { id: string; name: string; email: string; clubId: string };
    };

export type FanGame = {
  gameId: string;
  title: string;
  status: "draft" | "lobby" | "live" | "ended" | "cancelled";
  playedAt: string | null;
  nickname: string;
  score: number;
  /** only for ended games; null if the player is hidden */
  rank: number | null;
  players: number | null;
};

export type FanGamesPage = {
  items: FanGame[];
  page: number;
  totalPages: number;
};
