import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

describeLive("games started by hand against a live PocketBase", () => {
  const url = process.env.PB_URL ?? "http://127.0.0.1:8091";
  const email = process.env.PB_SUPERUSER_EMAIL ?? "live@rp.local";
  const password = process.env.PB_SUPERUSER_PASSWORD ?? "live-test-password";

  const client = new PocketBase(url);
  client.autoCancellation(false);

  const run = Math.random().toString(36).slice(2, 8);
  const created: Array<[string, string]> = [];
  let clubId = "";

  beforeAll(async () => {
    await client.collection("_superusers").authWithPassword(email, password);
    const club = await client
      .collection("clubs")
      .create({ name: `Club ${run}`, slug: `club-${run}` });
    clubId = club.id;
    created.push(["clubs", clubId]);
  });

  afterAll(async () => {
    for (const [collection, id] of created.reverse()) {
      await client.collection(collection).delete(id).catch(() => {});
    }
  });

  // A game started by hand is planned for a day: noon of it is what gets saved.
  const DAY = Date.parse("2030-01-02T12:00:00.000Z");

  const draft = (startsAt: number, manual: boolean, inClub = clubId) =>
    import("../../src/repo/admin-games.js").then(({ createDraftGame }) =>
      createDraftGame({
        clubId: inClub,
        locale: "en",
        title: `Manual start ${run}`,
        homeTeam: "Home",
        opponent: "Away",
        startsAt,
        manual,
      }),
    );

  it("saves a game started by hand with its planned day and reads it back with no start time", async () => {
    const { getClubGame } = await import("../../src/repo/admin-games.js");
    const { getGameById } = await import("../../src/repo/games.js");

    const game = await draft(DAY, true);
    created.push(["games", game.id]);

    expect(game.startsAt).toBeNull();
    expect(game.date).toBe(DAY);
    // The column holds the planned day: it is what the games list is ordered by.
    const raw = await client.collection("games").getOne(game.id);
    expect(Date.parse(raw.starts_at)).toBe(DAY);
    expect(raw.manual_start).toBe(true);
    expect((await getClubGame(game.id, clubId))?.startsAt).toBeNull();
    // The game engine must never see the planned day as a time to start at.
    expect((await getGameById(game.id))?.startsAt).toBeNull();
  });

  it("switches a game between a set time and a start by hand through updateGameFields", async () => {
    const { updateGameFields } = await import("../../src/repo/admin-games.js");
    const at = Date.parse("2030-01-02T03:04:05.000Z");

    const game = await draft(at, false);
    created.push(["games", game.id]);
    expect(game.startsAt).toBe(at);
    expect(game.date).toBe(at);

    const byHand = await updateGameFields(game.id, { startsAt: DAY, manual: true });
    expect(byHand.startsAt).toBeNull();
    expect(byHand.date).toBe(DAY);

    expect((await updateGameFields(game.id, { startsAt: at, manual: false })).startsAt).toBe(at);
  });

  it("gives a game started by hand its real start (moveStartsAt) and drops the flag", async () => {
    const { getClubGame } = await import("../../src/repo/admin-games.js");
    const { getGameById, moveStartsAt } = await import("../../src/repo/games.js");
    const at = Date.parse("2030-01-02T03:04:05.000Z");

    const game = await draft(DAY, true);
    created.push(["games", game.id]);
    await moveStartsAt(game.id, new Date(at).toISOString());

    expect((await getClubGame(game.id, clubId))?.startsAt).toBe(at);
    expect((await getGameById(game.id))?.startsAt).toBe(at);
    expect((await client.collection("games").getOne(game.id)).manual_start).toBe(false);
  });

  it("lists the games still to be played, nearest first, then the finished ones, newest first", async () => {
    const { listClubGames } = await import("../../src/repo/admin-games.js");
    const club = await client
      .collection("clubs")
      .create({ name: `Order ${run}`, slug: `order-${run}` });
    created.push(["clubs", club.id]);
    const DAY_MS = 24 * 60 * 60 * 1000;
    const march = Date.parse("2030-03-01T12:00:00.000Z");

    const make = async (title: string, startsAt: number, manual: boolean, status?: string) => {
      const game = await draft(startsAt, manual, club.id);
      created.push(["games", game.id]);
      await client.collection("games").update(game.id, { title, ...(status ? { status } : {}) });
    };
    await make("draft 9 Mar", march + 8 * DAY_MS, false);
    await make("ended 1 Feb", march - 28 * DAY_MS, false, "ended");
    await make("by hand 5 Mar", march + 4 * DAY_MS, true);
    await make("ended 20 Feb", march - 9 * DAY_MS, false, "ended");
    await make("timed 2 Mar", march + DAY_MS, false);

    const first = await listClubGames(club.id, 1, 3);
    expect(first.items.map((g) => g.title)).toEqual(["timed 2 Mar", "by hand 5 Mar", "draft 9 Mar"]);
    expect(first.totalItems).toBe(5);
    expect(first.totalPages).toBe(2);
    const second = await listClubGames(club.id, 2, 3);
    expect(second.items.map((g) => g.title)).toEqual(["ended 20 Feb", "ended 1 Feb"]);
    // A game started by hand shows its planned day, and has no start time.
    expect(first.items[1]).toMatchObject({ startsAt: null, date: march + 4 * DAY_MS });
  });

  it("deletes a game with its questions, quiz and players (no orphans)", async () => {
    const { deleteGame, replaceGameQuestions, getClubGame } = await import(
      "../../src/repo/admin-games.js"
    );

    const game = await draft(DAY, true);
    created.push(["games", game.id]);
    const marker = `Delete me ${run}`;
    await replaceGameQuestions(game.id, [
      { text: `${marker} 1`, options: ["a", "b", "c", "d"], correctOption: 0 },
      { text: `${marker} 2`, options: ["a", "b", "c", "d"], correctOption: 1 },
    ]);
    const participant = await client.collection("participants").create({
      game: game.id,
      nickname: `ghost${run}`,
      session_token: `ghost-${run}`,
      score: 0,
      hidden: false,
    });

    await deleteGame(game.id);

    expect(await getClubGame(game.id, clubId)).toBeNull();
    const questions = await client.collection("quiz_questions").getFullList({
      filter: client.filter("text ~ {:marker}", { marker }),
    });
    expect(questions).toHaveLength(0);
    const quizzes = await client
      .collection("quizzes")
      .getFullList({ filter: client.filter("game = {:id}", { id: game.id }) });
    expect(quizzes).toHaveLength(0);
    await expect(
      client.collection("participants").getOne(participant.id),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("deletes a game that never had questions", async () => {
    const { deleteGame, getClubGame } = await import("../../src/repo/admin-games.js");

    const game = await draft(DAY, true);
    await deleteGame(game.id);

    expect(await getClubGame(game.id, clubId)).toBeNull();
  });
});
