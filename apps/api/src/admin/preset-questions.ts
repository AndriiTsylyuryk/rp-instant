import { QuestionFields, shuffle, type Sport } from "@rp/shared";
import type { GeneratedQuestion } from "./gemini.js";
import basketball from "./presets/basketball.json" with { type: "json" };
import football from "./presets/football.json" with { type: "json" };

type PresetFile = {
  questions: Array<{ question: string; answers: string[]; correct: number }>;
};

function load(file: PresetFile): GeneratedQuestion[] {
  return file.questions.flatMap((q) => {
    const parsed = QuestionFields.safeParse({
      text: q.question,
      options: q.answers,
      correctOption: q.correct,
    });
    return parsed.success ? [parsed.data] : [];
  });
}

/**
 * shortcut: "Draft with AI" hands out these ready-made questions (Estonian, whatever the club's
 * language) for the sports that have a file, and asks Gemini only for the rest. Remove a sport
 * here to give it back to the model.
 */
export const PRESETS: Partial<Record<Sport, GeneratedQuestion[]>> = {
  football: load(football),
  basketball: load(basketball),
};

/** `count` random questions of the sport, none of them in `avoid`; null when the sport has no file. */
export function pickPresetQuestions(
  sport: Sport,
  count: number,
  avoid: string[],
  rng: () => number = Math.random,
): GeneratedQuestion[] | null {
  const pool = PRESETS[sport];
  if (!pool) return null;
  // Both sides are collapsed by the shared text rule, so the case is all that can differ.
  const taken = new Set(avoid.map((text) => text.toLowerCase()));
  return shuffle(
    pool.filter((q) => !taken.has(q.text.toLowerCase())),
    rng,
  ).slice(0, count);
}
