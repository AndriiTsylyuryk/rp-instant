import { describe, expect, it } from "vitest";
import {
  BankItemBody,
  BankItemPatch,
  BankQuery,
  GameFieldsBody,
  GameFieldsPatch,
  QuestionInput,
  QuestionsBody,
} from "../src/admin/validation.js";

const question = {
  text: "Who won the derby?",
  options: ["A", "B", "C", "D"],
  correctOption: 1,
};

describe("QuestionInput", () => {
  it("accepts a valid question and normalizes whitespace", () => {
    const parsed = QuestionInput.parse({
      ...question,
      text: "  Who   won  ",
      options: [" A ", "B", "C", "D"],
    });

    expect(parsed.text).toBe("Who won");
    expect(parsed.options[0]).toBe("A");
  });

  it("requires exactly four options", () => {
    expect(QuestionInput.safeParse({ ...question, options: ["A", "B", "C"] }).success).toBe(false);
    expect(QuestionInput.safeParse({ ...question, options: ["A", "B", "C", "D", "E"] }).success).toBe(false);
  });

  it("rejects duplicate options regardless of case", () => {
    expect(QuestionInput.safeParse({ ...question, options: ["A", "a", "C", "D"] }).success).toBe(false);
  });

  it("rejects a correct option outside 0..3", () => {
    expect(QuestionInput.safeParse({ ...question, correctOption: 4 }).success).toBe(false);
    expect(QuestionInput.safeParse({ ...question, correctOption: -1 }).success).toBe(false);
  });

  it("rejects empty options and too long text", () => {
    expect(QuestionInput.safeParse({ ...question, options: ["A", " ", "C", "D"] }).success).toBe(false);
    expect(QuestionInput.safeParse({ ...question, text: "x".repeat(301) }).success).toBe(false);
  });

  it("accepts an optional bank id and rejects a malformed one", () => {
    expect(QuestionInput.safeParse({ ...question, bankId: "abcde1234567890" }).success).toBe(true);
    expect(QuestionInput.safeParse({ ...question, bankId: null }).success).toBe(true);
    expect(QuestionInput.safeParse({ ...question, bankId: "short" }).success).toBe(false);
  });
});

describe("QuestionsBody", () => {
  it("allows an empty draft and caps the list at 20", () => {
    expect(QuestionsBody.safeParse({ questions: [] }).success).toBe(true);
    expect(
      QuestionsBody.safeParse({ questions: Array.from({ length: 21 }, () => question) }).success,
    ).toBe(false);
  });
});

describe("GameFieldsBody", () => {
  const base = {
    title: "Derby night",
    homeTeam: "Flora",
    opponent: "Levadia",
    startsAt: Date.now() + 60_000,
  };

  it("has no venue: one sent with the game is dropped", () => {
    expect(GameFieldsBody.parse({ ...base, stadium: "Elsewhere" })).not.toHaveProperty("stadium");
  });

  it("requires title, teams and a start time", () => {
    expect(GameFieldsBody.safeParse({ ...base, title: "ab" }).success).toBe(false);
    expect(GameFieldsBody.safeParse({ ...base, opponent: "" }).success).toBe(false);
    expect(GameFieldsBody.safeParse({ ...base, startsAt: "tomorrow" }).success).toBe(false);
  });

  it("patch needs at least one field", () => {
    expect(GameFieldsPatch.safeParse({}).success).toBe(false);
    expect(GameFieldsPatch.safeParse({ title: "New title" }).success).toBe(true);
  });
});

describe("bank schemas", () => {
  const item = { topic: "club", ...question };

  it("defaults the origin to manual and validates the topic", () => {
    expect(BankItemBody.parse(item).origin).toBe("manual");
    expect(BankItemBody.safeParse({ ...item, topic: "weather" }).success).toBe(false);
  });

  it("does not allow changing the origin through a patch", () => {
    const parsed = BankItemPatch.parse({ text: "New text here", origin: "ai" });
    expect(parsed).not.toHaveProperty("origin");
  });

  it("paginates with sane defaults and limits", () => {
    expect(BankQuery.parse({})).toMatchObject({ page: 1, perPage: 10 });
    expect(BankQuery.safeParse({ perPage: 500 }).success).toBe(false);
  });
});
