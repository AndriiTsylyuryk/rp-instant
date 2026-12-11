import { afterAll, beforeAll, describe, expect, it } from "vitest";
import PocketBase from "pocketbase";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

describeLive("games without a start time against a live PocketBase", () => {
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

  const draft = (startsAt: number | null) =>
    import("../../src/repo/admin-games.js").then(({ createDraftGame }) =>
      createDraftGame({
        clubId,
        locale: "en",
        title: `Manual start ${run}`,
        homeTeam: "Home",
        opponent: "Away",
        stadium: "",
        startsAt,
      }),
    );

  it("saves a draft with no start time and reads it back as null", async () => {
    const { getClubGame } = await import("../../src/repo/admin-games.js");

    const game = await draft(null);
    created.push(["games", game.id]);

    expect(game.startsAt).toBeNull();
    // PocketBase stores an empty date as "".
    const raw = await client.collection("games").getOne(game.id);
    expect(raw.starts_at).toBe("");
    expect((await getClubGame(game.id, clubId))?.startsAt).toBeNull();
  });

  it("clears and sets the start time through updateGameFields", async () => {
    const { updateGameFields } = await import("../../src/repo/admin-games.js");
    const at = Date.parse("2030-01-02T03:04:05.000Z");

    const game = await draft(at);
    created.push(["games", game.id]);
    expect(game.startsAt).toBe(at);

    expect((await updateGameFields(game.id, { startsAt: null })).startsAt).toBeNull();
    expect((await updateGameFields(game.id, { startsAt: at })).startsAt).toBe(at);
  });

  it("starts the countdown of a game that had no start time (moveStartsAt)", async () => {
    const { getClubGame } = await import("../../src/repo/admin-games.js");
    const { moveStartsAt } = await import("../../src/repo/games.js");
    const at = Date.parse("2030-01-02T03:04:05.000Z");

    const game = await draft(null);
    created.push(["games", game.id]);
    await moveStartsAt(game.id, new Date(at).toISOString());

    expect((await getClubGame(game.id, clubId))?.startsAt).toBe(at);
  });

  it("deletes a game with its questions, quiz and players (no orphans)", async () => {
    const { deleteGame, replaceGameQuestions, getClubGame } = await import(
      "../../src/repo/admin-games.js"
    );

    const game = await draft(null);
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

    const game = await draft(null);
    await deleteGame(game.id);

    expect(await getClubGame(game.id, clubId)).toBeNull();
  });
});
