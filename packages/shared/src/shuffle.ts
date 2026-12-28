/** A shuffled copy (Fisher–Yates); `rng` returns [0, 1) like Math.random. */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The answers in a random order, the right one followed to its new place. */
export function shuffleAnswers<T extends { options: string[]; correctOption: number }>(
  question: T,
  rng: () => number = Math.random,
): T {
  const order = shuffle(question.options.map((_, i) => i), rng);
  return {
    ...question,
    options: order.map((i) => question.options[i]),
    correctOption: order.indexOf(question.correctOption),
  };
}
