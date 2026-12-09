import { describe, expect, it } from "vitest";
import {
  getRemainingQuizSeconds,
  QUIZ_DURATION_SECONDS,
} from "./timer";

describe("getRemainingQuizSeconds", () => {
  const startedAt = "2026-12-09T10:00:00.000Z";
  const startTime = new Date(startedAt).getTime();

  it("starts at the configured quiz duration", () => {
    expect(getRemainingQuizSeconds(startedAt, startTime)).toBe(
      QUIZ_DURATION_SECONDS,
    );
  });

  it("counts down to zero and never becomes negative", () => {
    const deadline = startTime + QUIZ_DURATION_SECONDS * 1000;

    expect(getRemainingQuizSeconds(startedAt, deadline - 1)).toBe(1);
    expect(getRemainingQuizSeconds(startedAt, deadline)).toBe(0);
    expect(getRemainingQuizSeconds(startedAt, deadline + 1000)).toBe(0);
  });
});
