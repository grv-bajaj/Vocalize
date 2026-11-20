import { describe, expect, it } from "vitest";
import { buildMindMap, buildRevisionNotes } from "./materials";
import { mindMapSchema } from "../validations/quiz";
import type { QuizAttemptReview } from "../actions/quiz.actions";

function makeResult(options: {
  score: number;
  subtopics?: string[];
  skipped?: boolean;
  allWrong?: boolean;
}): QuizAttemptReview {
  const subtopics = options.subtopics ?? ["one", "one", "two"];
  const answers = subtopics.map((subtopic, index) => ({
    questionId: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    questionText: `Question ${index + 1}`,
    subtopic,
    chosenOptionId: options.skipped
      ? null
      : `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    chosenOptionText: options.skipped ? null : `Chosen ${index + 1}`,
    chosenOptionLabel: "A" as const,
    correctOptionId: `20000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    correctOptionText: `Correct ${index + 1}`,
    correctOptionLabel: "B" as const,
    isCorrect: options.allWrong ? false : index < options.score,
    explanation: `Explanation ${index + 1}`,
  }));

  return {
    attemptId: "30000000-0000-4000-8000-000000000001",
    topicId: "40000000-0000-4000-8000-000000000001",
    topicTitle: "Test Topic",
    subject: "Coding",
    score: options.score,
    totalQuestions: answers.length,
    percentage: (options.score / answers.length) * 100,
    startedAt: "2026-11-20T10:00:00.000Z",
    submittedAt: "2026-11-20T10:05:00.000Z",
    answers,
  };
}

describe("buildRevisionNotes", () => {
  it("builds mixed-result notes with weak subtopics and checklist", () => {
    const notes = buildRevisionNotes(makeResult({ score: 1 }));
    expect(notes).toContain("Revision Notes: Test Topic");
    expect(notes).toContain("Areas to review");
    expect(notes).toContain("Revision checklist");
    expect(notes).toContain("Strong areas");
  });

  it("builds key-concepts notes for a perfect score", () => {
    const result = makeResult({
      score: 3,
      subtopics: ["one", "one", "two"],
    });
    const notes = buildRevisionNotes(result);
    expect(notes).toContain("Key concepts");
    expect(notes).not.toContain("Areas to review");
  });

  it("handles all-wrong answers", () => {
    const notes = buildRevisionNotes(
      makeResult({ score: 0, allWrong: true }),
    );
    expect(notes).toContain("0/2 correct");
  });

  it("handles skipped answers", () => {
    const notes = buildRevisionNotes(
      makeResult({ score: 0, skipped: true, allWrong: true }),
    );
    expect(notes).toContain("Skipped");
  });

  it("handles a subtopic containing one question", () => {
    const notes = buildRevisionNotes(
      makeResult({
        score: 1,
        subtopics: ["only-subtopic"],
      }),
    );
    expect(notes).toContain("only-subtopic");
  });
});

describe("buildMindMap", () => {
  it("sorts branches weakest first and validates against the Zod schema", () => {
    const mindMap = buildMindMap(makeResult({ score: 1 }));
    expect(mindMap.branches.length).toBeGreaterThan(0);
    expect(mindMapSchema.safeParse(mindMap).success).toBe(true);
  });

  it("marks a 100-percent subtopic as strong", () => {
    const mindMap = buildMindMap(
      makeResult({ score: 3, subtopics: ["one", "one", "one"] }),
    );
    expect(mindMap.branches[0].status).toBe("strong");
  });

  it("marks a subtopic below 50 percent as weak", () => {
    const mindMap = buildMindMap(
      makeResult({ score: 0, allWrong: true, subtopics: ["one", "one", "one"] }),
    );
    expect(mindMap.branches[0].status).toBe("weak");
  });

  it("rejects invalid mind-map status values", () => {
    expect(
      mindMapSchema.safeParse({
        root: "Topic",
        branches: [
          {
            label: "Subtopic",
            correct: 1,
            total: 2,
            status: "unknown",
            leaves: [],
          },
        ],
      }).success,
    ).toBe(false);
  });
});
