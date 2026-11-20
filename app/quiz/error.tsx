"use client";

import Link from "next/link";

export default function QuizError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <div className="quiz-empty" role="alert">
        <h1>Quiz could not be loaded</h1>
        <p>Please try again or return to the quiz library.</p>
        <div className="quiz-error-actions">
          <button type="button" className="btn-primary" onClick={reset}>
            Try again
          </button>
          <Link href="/quiz" className="quiz-retry-button">
            Quiz library
          </Link>
        </div>
      </div>
    </main>
  );
}
