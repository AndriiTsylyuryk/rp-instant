import { describe, expect, it } from "vitest";
import { orderGames } from "../src/admin/game-order.js";

const game = (id: string, status: string, date: number) => ({ id, status, date });
const ids = (games: { id: string }[]) => games.map((g) => g.id);

describe("orderGames", () => {
  it("puts the games still to be played first, the nearest date first, drafts among them", () => {
    const games = [
      game("late", "lobby", 300),
      game("draft", "draft", 100),
      game("live", "live", 50),
      game("mid", "lobby", 200),
    ];

    expect(ids(orderGames(games))).toEqual(["live", "draft", "mid", "late"]);
  });

  it("puts the finished games after them, the newest first", () => {
    const games = [
      game("old", "ended", 10),
      game("next", "lobby", 500),
      game("cancelled", "cancelled", 30),
      game("recent", "ended", 40),
    ];

    expect(ids(orderGames(games))).toEqual(["next", "recent", "cancelled", "old"]);
  });

  it("keeps the incoming order of games with the same date, and does not touch the input", () => {
    const games = [game("a", "draft", 100), game("b", "draft", 100), game("c", "draft", 100)];
    const copy = [...games];

    expect(ids(orderGames(games))).toEqual(["a", "b", "c"]);
    expect(games).toEqual(copy);
  });

  it("is empty for no games", () => {
    expect(orderGames([])).toEqual([]);
  });
});
