export interface ScoringAnswer {
  selectedOptionId: string | null;
  correctOptionId: string;
}

export function calculateQuizScore(
  answers: readonly ScoringAnswer[],
  totalQuestions: number,
) {
  const score = answers.filter(
    (answer) =>
      answer.selectedOptionId !== null &&
      answer.selectedOptionId === answer.correctOptionId,
  ).length;

  return {
    score,
    percentage:
      totalQuestions > 0
        ? Math.round((score / totalQuestions) * 100 * 100) / 100
        : 0,
  };
}
