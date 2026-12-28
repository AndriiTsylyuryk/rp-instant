import { describe, expect, it } from "vitest";
import { PRESETS, pickPresetQuestions } from "../src/admin/preset-questions.js";

describe("pickPresetQuestions", () => {
  it("loads every question of the football and basketball files", () => {
    // A question the shared rules refuse is skipped without a word: none may be.
    expect(PRESETS.football).toHaveLength(200);
    expect(PRESETS.basketball).toHaveLength(200);
  });

  it("gives `count` different questions, in a random order", () => {
    const first = pickPresetQuestions("football", 10, [], () => 0.1)!;
    const second = pickPresetQuestions("football", 10, [], () => 0.9)!;

    expect(first).toHaveLength(10);
    expect(new Set(first.map((q) => q.text)).size).toBe(10);
    expect(first.map((q) => q.text)).not.toEqual(second.map((q) => q.text));
  });

  it("leaves out the questions to avoid, whatever their case", () => {
    const all = PRESETS.basketball!;
    const avoid = all.slice(0, 195).map((q) => q.text.toUpperCase());

    const left = pickPresetQuestions("basketball", 10, avoid)!;

    expect(left.map((q) => q.text).sort()).toEqual(all.slice(195).map((q) => q.text).sort());
  });

  it("has nothing for a sport with no file, which goes to the model", () => {
    expect(pickPresetQuestions("volleyball", 3, [])).toBeNull();
  });
});
