import { pb, sendInBatches, withPb } from "./pb.js";

export type AnswerInput = {
  gameId: string;
  participantId: string;
  questionId: string;
  option: number;
  /** When the server received it (ms). */
  answeredAt: number;
  elapsedMs: number;
  isCorrect: boolean;
  points: number;
};

/** A closed round's answers, written in batches (the engine keeps them in memory until then). */
export function saveAnswers(answers: AnswerInput[]): Promise<void> {
  return sendInBatches(answers, (batch, answer) => {
    batch.collection("answers").create({
      game: answer.gameId,
      participant: answer.participantId,
      quiz_question: answer.questionId,
      option: answer.option,
      answered_at: new Date(answer.answeredAt).toISOString(),
      elapsed_ms: answer.elapsedMs,
      is_correct: answer.isCorrect,
      points: answer.points,
    });
  });
}

/** Each player's points so far, from the saved answers: the scores of a game the engine reloads. */
export async function sumPointsByParticipant(
  gameId: string,
): Promise<Map<string, number>> {
  const rows = await withPb(() =>
    pb.collection("answers").getFullList<{ participant: string; points: number }>({
      filter: pb.filter("game = {:gameId} && points > 0", { gameId }),
      fields: "participant,points",
    }),
  );

  const sums = new Map<string, number>();
  for (const row of rows) {
    sums.set(row.participant, (sums.get(row.participant) ?? 0) + (row.points ?? 0));
  }
  return sums;
}
