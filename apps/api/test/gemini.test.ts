import { describe, expect, it, vi } from "vitest";
import {
  buildPlan,
  buildPrompt,
  CATEGORIES,
  generateQuestions,
  parseQuestions,
} from "../src/admin/gemini.js";

const input = { sport: "basketball", locale: "et", count: 4, avoid: [] } as const;
const noShuffle = () => 0.999;

const reply = (questions: unknown) => ({
  candidates: [{ content: { parts: [{ text: JSON.stringify(questions) }] } }],
});

const valid = (n: number) => ({
  text: `Question number ${n}?`,
  options: ["A", "B", "C", "D"],
  correctOption: 1,
});

function fakeFetch(status: number, body: unknown = reply([valid(1)])) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

describe("buildPlan", () => {
  it("gives every question its own category while categories last", () => {
    const plan = buildPlan(CATEGORIES.length);

    expect(new Set(plan.map((p) => p.category)).size).toBe(CATEGORIES.length);
  });

  it("mixes the difficulty levels", () => {
    const plan = buildPlan(3);

    expect(new Set(plan.map((p) => p.difficulty)).size).toBe(3);
  });
});

describe("buildPrompt", () => {
  it("names the sport and the language of the club", () => {
    const prompt = buildPrompt(input, buildPlan(4));

    expect(prompt).toContain("basketball");
    expect(prompt).toContain("Estonian");
    expect(prompt).toContain("every answer option");
  });

  it("lists the questions to avoid only when there are some", () => {
    expect(buildPrompt(input, buildPlan(4))).not.toContain("Do not repeat or rephrase");

    const prompt = buildPrompt({ ...input, avoid: ["Old question?"] }, buildPlan(4));

    expect(prompt).toContain("- Old question?");
  });
});

describe("parseQuestions", () => {
  it("drops invalid and duplicate questions and stops at count", () => {
    const payload = reply([
      valid(1),
      { ...valid(2), options: ["A", "A", "C", "D"] },
      { ...valid(1), text: "QUESTION NUMBER 1?" },
      { ...valid(3), correctOption: 7 },
      valid(4),
      valid(5),
    ]);

    const result = parseQuestions(payload, 2, noShuffle);

    expect(result.map((q) => q.text)).toEqual(["Question number 1?", "Question number 4?"]);
  });

  it("keeps the correct answer correct after shuffling the options", () => {
    for (let i = 0; i < 20; i++) {
      const [q] = parseQuestions(reply([valid(1)]), 1);

      expect(q.options[q.correctOption]).toBe("B");
      expect([...q.options].sort()).toEqual(["A", "B", "C", "D"]);
    }
  });

  it("fails when nothing usable comes back", () => {
    expect(() => parseQuestions(reply([]), 3)).toThrow(/ai_bad_response/);
    expect(() => parseQuestions(null, 3)).toThrow(/ai_bad_response/);
    expect(() =>
      parseQuestions({ candidates: [{ content: { parts: [{ text: "nope" }] } }] }, 3),
    ).toThrow(/ai_bad_response/);
  });
});

describe("generateQuestions", () => {
  it("is unavailable without an API key", async () => {
    const saved = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    await expect(generateQuestions(input)).rejects.toMatchObject({ code: "ai_unavailable" });

    if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
  });

  it("sends the key in a header, not in the URL", async () => {
    const fetchImpl = fakeFetch(200);

    await generateQuestions(input, { apiKey: "secret", model: "m1", fetchImpl });

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/m1:generateContent");
    expect(url).not.toContain("secret");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("secret");
  });

  it.each([
    [429, "ai_rate_limited"],
    [404, "ai_unavailable"],
    [403, "ai_unavailable"],
    [500, "ai_bad_response"],
  ])("maps HTTP %i to %s", async (status, code) => {
    await expect(
      generateQuestions(input, { apiKey: "k", fetchImpl: fakeFetch(status, {}) }),
    ).rejects.toMatchObject({ code });
  });

  it("maps a timeout to ai_timeout", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new DOMException("timeout", "TimeoutError");
    });

    await expect(
      generateQuestions(input, { apiKey: "k", fetchImpl }),
    ).rejects.toMatchObject({ code: "ai_timeout" });
  });
});
