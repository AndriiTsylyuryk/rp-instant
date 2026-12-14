type Orderable = { status: string; date: number };

const isOver = (game: Orderable) =>
  game.status === "ended" || game.status === "cancelled";

/**
 * The order of the games list: the games still to be played first, the nearest date first
 * (drafts and games waiting for a manual start sit among them by their date), then the
 * finished ones, the newest first. Equal dates keep the order they came in.
 */
export function orderGames<T extends Orderable>(games: T[]): T[] {
  const upcoming = games.filter((game) => !isOver(game)).sort((a, b) => a.date - b.date);
  const past = games.filter(isOver).sort((a, b) => b.date - a.date);
  return [...upcoming, ...past];
}
