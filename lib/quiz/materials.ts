import type { QuizAttemptReview } from "@/lib/actions/quiz.actions";

export interface MindMapResult {
  root: string;
  branches: Array<{
    label: string;
    correct: number;
    total: number;
    status: "strong" | "partial" | "weak";
    leaves: Array<{
      text: string;
      isCorrect: boolean;
    }>;
  }>;
}

interface SubtopicStats {
  subtopic: string;
  correct: number;
  total: number;
  missed: QuizAttemptReview["answers"];
  answers: QuizAttemptReview["answers"];
}

function truncateLeafText(text: string, maxLength = 120) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 3).trim()}...`;
}

function getSubtopicStats(result: QuizAttemptReview): SubtopicStats[] {
  const grouped = new Map<string, QuizAttemptReview["answers"]>();

  for (const answer of result.answers) {
    const existing = grouped.get(answer.subtopic) ?? [];
    grouped.set(answer.subtopic, [...existing, answer]);
  }

  return Array.from(grouped.entries())
    .map(([subtopic, answers]) => {
      const correct = answers.filter((answer) => answer.isCorrect).length;
      return {
        subtopic,
        correct,
        total: answers.length,
        missed: answers.filter((answer) => !answer.isCorrect),
        answers,
      };
    })
    .sort((first, second) => {
      const firstAccuracy = first.correct / first.total;
      const secondAccuracy = second.correct / second.total;
      return (
        firstAccuracy - secondAccuracy ||
        first.subtopic.localeCompare(second.subtopic)
      );
    });
}

export function buildRevisionNotes(result: QuizAttemptReview): string {
  const date = new Date(result.submittedAt).toLocaleDateString();
  const stats = getSubtopicStats(result);
  const lines = [
    `# Revision Notes: ${result.topicTitle}`,
    "",
    `Score: ${result.score}/${result.totalQuestions} (${result.percentage}%)`,
    `Attempt date: ${date}`,
    "",
  ];

  const weakStats = stats.filter((item) => item.correct / item.total < 1);
  const strongStats = stats.filter((item) => item.correct / item.total === 1);

  if (weakStats.length === 0) {
    lines.push("## Key concepts", "");
    for (const item of stats) {
      const uniqueExplanations = Array.from(
        new Set(item.answers.map((answer) => answer.explanation)),
      );
      lines.push(`### ${item.subtopic}`);
      for (const explanation of uniqueExplanations) {
        lines.push(`- ${explanation}`);
      }
      lines.push("");
    }
  } else {
    lines.push("## Areas to review", "");
    for (const item of weakStats) {
      lines.push(
        `### ${item.subtopic} - ${item.correct}/${item.total} correct`,
      );
      for (const answer of item.missed) {
        lines.push(`#### ${answer.questionText}`);
        lines.push(
          `- **Your answer:** ${answer.chosenOptionText ? `${answer.chosenOptionLabel}. ${answer.chosenOptionText}` : "Skipped"}`,
        );
        lines.push(
          `- **Correct answer:** ${answer.correctOptionLabel}. ${answer.correctOptionText}`,
        );
        lines.push(`- **Why:** ${answer.explanation}`);
        lines.push("");
      }
    }
  }

  lines.push("## Revision checklist", "");
  if (weakStats.length === 0) {
    lines.push("- [ ] Review the key concepts listed above");
  } else {
    for (const item of weakStats) {
      lines.push(`- [ ] Review ${item.subtopic}`);
    }
  }

  lines.push("", "## Strong areas", "");
  if (strongStats.length === 0) {
    lines.push("- No subtopic reached 100% accuracy.");
  } else {
    for (const item of strongStats) {
      lines.push(`- ${item.subtopic} (${item.correct}/${item.total} correct)`);
    }
  }

  return lines.join("\n");
}

export function buildMindMap(result: QuizAttemptReview): MindMapResult {
  const stats = getSubtopicStats(result);

  const branches = stats.map((item) => {
    const accuracy = (item.correct / item.total) * 100;
    const status =
      accuracy >= 80
        ? ("strong" as const)
        : accuracy >= 50
          ? ("partial" as const)
          : ("weak" as const);

    return {
      label: item.subtopic,
      correct: item.correct,
      total: item.total,
      status,
      leaves: item.answers.map((answer) => ({
        text: truncateLeafText(answer.explanation),
        isCorrect: answer.isCorrect,
      })),
    };
  });

  return {
    root: result.topicTitle,
    branches,
  };
}
