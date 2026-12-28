import { describe, expect, it } from "vitest";
import { shuffleAnswers } from "../src/shuffle.js";

const question = { text: "Who?", options: ["Right", "B", "C", "D"], correctOption: 0, bankId: "x" };

describe("shuffleAnswers", () => {
  it("keeps the same answers and the same right one, wherever it lands", () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const shuffled = shuffleAnswers(question, () => r);
      expect([...shuffled.options].sort()).toEqual([...question.options].sort());
      expect(shuffled.options[shuffled.correctOption]).toBe("Right");
      expect(shuffled).toMatchObject({ text: "Who?", bankId: "x" });
    }
  });

  it("moves the right answer off A", () => {
    // With rng 0 every swap takes the first item: A goes last.
    expect(shuffleAnswers(question, () => 0).correctOption).toBe(3);
    expect(question.options[0]).toBe("Right"); // the input is not changed
  });

  it("lands the right answer on every letter about as often", () => {
    const seen = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) seen[shuffleAnswers(question).correctOption] += 1;
    for (const n of seen) expect(n).toBeGreaterThan(800);
  });
});
