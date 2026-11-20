import { describe, expect, it } from "vitest";
import { calculateQuizScore } from "./scoring";

describe("calculateQuizScore", () => {
  it("counts correct answers and calculates percentage", () => {
    expect(
      calculateQuizScore(
        [
          { selectedOptionId: "a", correctOptionId: "a" },
          { selectedOptionId: "b", correctOptionId: "c" },
          { selectedOptionId: "c", correctOptionId: "c" },
        ],
        3,
      ),
    ).toEqual({ score: 2, percentage: 66.67 });
  });

  it("counts skipped answers as incorrect", () => {
    expect(
      calculateQuizScore(
        [
          { selectedOptionId: null, correctOptionId: "a" },
          { selectedOptionId: "b", correctOptionId: "b" },
        ],
        2,
      ),
    ).toEqual({ score: 1, percentage: 50 });
  });

  it("returns a perfect score", () => {
    expect(
      calculateQuizScore(
        [
          { selectedOptionId: "a", correctOptionId: "a" },
          { selectedOptionId: "b", correctOptionId: "b" },
        ],
        2,
      ),
    ).toEqual({ score: 2, percentage: 100 });
  });
});
