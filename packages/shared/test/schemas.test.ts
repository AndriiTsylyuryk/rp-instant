import { describe, expect, it } from "vitest";
import {
  ClubDetails,
  GameDetails,
  MAX_GAME_QUESTIONS,
  NewPassword,
  Nickname,
  QuestionFields,
} from "../src/index.js";

const question = {
  text: "Who won the derby?",
  options: ["Flora", "Levadia", "Nomme", "Paide"],
  correctOption: 0,
};

describe("QuestionFields", () => {
  it("accepts a valid question and collapses whitespace", () => {
    const result = QuestionFields.parse({
      ...question,
      text: "  Who   won  the derby? ",
    });
    expect(result.text).toBe("Who won the derby?");
  });

  it("rejects a correct option that is not a number (an unselected radio gives NaN)", () => {
    const result = QuestionFields.safeParse({ ...question, correctOption: NaN });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["correctOption"]);
  });

  it("rejects a correct option outside the options", () => {
    expect(QuestionFields.safeParse({ ...question, correctOption: 4 }).success).toBe(false);
    expect(QuestionFields.safeParse({ ...question, correctOption: -1 }).success).toBe(false);
  });

  it("rejects the wrong number of options", () => {
    expect(QuestionFields.safeParse({ ...question, options: ["a", "b", "c"] }).success).toBe(false);
  });

  it("rejects duplicate options regardless of case", () => {
    const result = QuestionFields.safeParse({
      ...question,
      options: ["Flora", "flora", "Nomme", "Paide"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty answer", () => {
    const result = QuestionFields.safeParse({
      ...question,
      options: ["Flora", "  ", "Nomme", "Paide"],
    });
    expect(result.success).toBe(false);
  });
});

describe("Nickname", () => {
  it("trims and collapses spaces", () => {
    expect(Nickname.parse("  Big   Fan ")).toBe("Big Fan");
  });

  it("counts length after trimming: 5 to 20 characters", () => {
    expect(Nickname.safeParse("  abcd  ").success).toBe(false);
    expect(Nickname.safeParse("abcde").success).toBe(true);
    expect(Nickname.safeParse("a".repeat(20)).success).toBe(true);
    expect(Nickname.safeParse("a".repeat(21)).success).toBe(false);
  });
});

describe("GameDetails", () => {
  const details = { title: "Derby night", homeTeam: "Flora", opponent: "Levadia" };

  it("requires a title of at least 3 characters and both teams", () => {
    expect(GameDetails.safeParse({ ...details, title: "ab" }).success).toBe(false);
    expect(GameDetails.safeParse({ ...details, homeTeam: " " }).success).toBe(false);
    expect(GameDetails.safeParse({ ...details, opponent: "" }).success).toBe(false);
  });

  it("has no venue: it is set once for the club", () => {
    expect(GameDetails.parse({ ...details, stadium: "A. Le Coq Arena" })).toEqual(details);
  });
});

describe("ClubDetails", () => {
  const club = { name: "Flora", stadium: "A. Le Coq Arena", sport: "football", locale: "et" };

  it("takes a name of up to 60 characters, tidied, because a home team holds no more", () => {
    expect(ClubDetails.parse({ ...club, name: "  Tallinna   Flora " }).name).toBe("Tallinna Flora");
    expect(ClubDetails.safeParse({ ...club, name: " " }).success).toBe(false);
    expect(ClubDetails.safeParse({ ...club, name: "a".repeat(60) }).success).toBe(true);
    expect(ClubDetails.safeParse({ ...club, name: "a".repeat(61) }).success).toBe(false);
  });

  it("lets the stadium be empty and caps it at 80 characters", () => {
    expect(ClubDetails.safeParse({ ...club, stadium: "" }).success).toBe(true);
    expect(ClubDetails.safeParse({ ...club, stadium: "a".repeat(81) }).success).toBe(false);
  });

  it("knows only the listed sports and languages", () => {
    expect(ClubDetails.safeParse(club).success).toBe(true);
    expect(ClubDetails.safeParse({ ...club, sport: "curling" }).success).toBe(false);
    expect(ClubDetails.safeParse({ ...club, locale: "fr" }).success).toBe(false);
  });
});

describe("NewPassword", () => {
  it("takes 8 to 71 characters", () => {
    expect(NewPassword.safeParse("a".repeat(7)).success).toBe(false);
    expect(NewPassword.safeParse("a".repeat(8)).success).toBe(true);
    expect(NewPassword.safeParse("a".repeat(71)).success).toBe(true);
    expect(NewPassword.safeParse("a".repeat(72)).success).toBe(false);
  });
});

describe("MAX_GAME_QUESTIONS", () => {
  it("fits one PocketBase batch of 50 requests", () => {
    expect(MAX_GAME_QUESTIONS).toBeLessThanOrEqual(50);
  });
});
