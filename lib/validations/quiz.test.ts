import { describe, expect, it } from "vitest";
import {
  mindMapSchema,
  startQuizSchema,
  submitQuizSchema,
} from "./quiz";

describe("quiz Zod schemas", () => {
  it("accepts a valid topic start", () => {
    expect(
      startQuizSchema.safeParse({
        topicId: "00000000-0000-4000-8000-000000000001",
      }).success,
    ).toBe(true);
  });

  it("accepts skipped and selected answers", () => {
    expect(
      submitQuizSchema.safeParse({
        topicId: "00000000-0000-4000-8000-000000000001",
        startedAt: "2026-11-20T10:00:00.000Z",
        answers: [
          {
            questionId: "10000000-0000-4000-8000-000000000001",
            selectedOptionId: null,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it("rejects invalid UUIDs", () => {
    expect(
      startQuizSchema.safeParse({ topicId: "not-a-uuid" }).success,
    ).toBe(false);
  });

  it("validates mind-map leaf and branch data", () => {
    expect(
      mindMapSchema.safeParse({
        root: "JavaScript",
        branches: [
          {
            label: "Functions",
            correct: 4,
            total: 5,
            status: "strong",
            leaves: [
              {
                text: "Closures retain outer scope.",
                isCorrect: true,
              },
            ],
          },
        ],
      }).success,
    ).toBe(true);
  });
});
