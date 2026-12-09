export const QUIZ_DURATION_SECONDS = 15 * 60;

export function getRemainingQuizSeconds(
  startedAt: string,
  now = Date.now(),
): number {
  const deadline =
    new Date(startedAt).getTime() + QUIZ_DURATION_SECONDS * 1000;
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
