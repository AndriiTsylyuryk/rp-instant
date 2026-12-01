import type { GameStatus } from "../api/admin";

const LABELS: Record<GameStatus, string> = {
  draft: "Draft",
  lobby: "Lobby open",
  live: "Live",
  ended: "Ended",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }: { status: GameStatus }) {
  return <span className={`badge badge-${status}`}>{LABELS[status]}</span>;
}
