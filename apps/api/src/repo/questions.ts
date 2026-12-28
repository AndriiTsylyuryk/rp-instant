import type { PublicQuestion, Sponsor } from "@rp/shared";
import { pb, withPb } from "./pb.js";

type QuizRow = {
  id: string;
  position: number;
};

type QuestionRow = {
  id: string;
  quiz: string;
  position: number;
  kind: "quiz" | "promo" | "";
  text: string;
  options: unknown;
  correct_option: number | null;
  double_points: boolean | null;
  sponsor_name: string | null;
  sponsor_logo: string | null;
};

export type Question = {
  id: string;
  index: number;
  kind: "quiz" | "promo";
  text: string;
  options: string[];
  correctOption: number | null;
  doublePoints: boolean;
  sponsor: Sponsor | null;
};

/** A sponsor logo's URL; Caddy (and Vite in dev) send /api/files/quiz_questions/* to PocketBase. */
export function sponsorOf(row: {
  id: string;
  sponsor_name?: string | null;
  sponsor_logo?: string | null;
}): Sponsor | null {
  const name = row.sponsor_name ?? "";
  const logo = row.sponsor_logo || null;
  if (!name && !logo) return null;
  return { name, logoUrl: logo && `/api/files/quiz_questions/${row.id}/${logo}` };
}

function toOptions(value: unknown): string[] {
  return Array.isArray(value) ? value.map((option) => String(option)) : [];
}

function toQuestion(row: QuestionRow, index: number): Question {
  return {
    id: row.id,
    index,
    kind: row.kind === "promo" ? "promo" : "quiz",
    text: row.text,
    options: toOptions(row.options),
    // PocketBase reads a blank number as 0: a promo's would mark A as right on the big screen.
    correctOption:
      row.kind !== "promo" && typeof row.correct_option === "number" ? row.correct_option : null,
    doublePoints: row.double_points ?? false,
    sponsor: row.kind === "promo" ? sponsorOf(row) : null,
  };
}

export function getQuestionsForGame(gameId: string): Promise<Question[]> {
  return withPb(async () => {
    const quizzes = await pb.collection("quizzes").getFullList<QuizRow>({
      filter: pb.filter("game= {:gameId}", { gameId }),
      sort: "position,created",
      fields: "id, position",
    });
    if (quizzes.length === 0) {
      return [];
    }
    const rows = await pb
      .collection("quiz_questions")
      .getFullList<QuestionRow>({
        filter: pb.filter("quiz.game = {:gameId}", { gameId }),
        sort: "position, created",
      });

    const byQuiz = new Map<string, QuestionRow[]>();
    for (const row of rows) {
      const list = byQuiz.get(row.quiz);
      if (list) {
        list.push(row);
      } else {
        byQuiz.set(row.quiz, [row]);
      }
    }

    const ordered = quizzes.flatMap((quiz) => byQuiz.get(quiz.id) ?? []);
    // The promos open the game, as the schedule built at publish expects (routes/admin.ts).
    const promos = ordered.filter((row) => row.kind === "promo");
    return [...promos, ...ordered.filter((row) => row.kind !== "promo")].map(toQuestion);
  });
}

export function toPublicQuestion(question: Question): PublicQuestion {
  return {
    index: question.index,
    kind: question.kind,
    text: question.text,
    options: question.options,
    doublePoints: question.doublePoints,
    sponsor: question.sponsor,
  };
}

export function isCorrectOption(question: Question, option: number): boolean {
  return question.kind === "quiz" && question.correctOption === option;
}
