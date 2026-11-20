import Link from "next/link";
import { Check, Clock3, RotateCcw, X } from "lucide-react";
import { getAttemptResult } from "@/lib/actions/quiz.actions";

interface QuizAttemptPageProps {
  params: Promise<{ attemptId: string }>;
}

function formatDuration(startedAt: string, submittedAt: string) {
  const seconds = Math.max(
    0,
    Math.floor(
      (new Date(submittedAt).getTime() - new Date(startedAt).getTime()) /
        1000,
    ),
  );
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

export default async function QuizAttemptPage({
  params,
}: QuizAttemptPageProps) {
  const { attemptId } = await params;
  const result = await getAttemptResult(attemptId);

  if (!result.ok) {
    return (
      <main>
        <div className="quiz-empty" role="alert">
          <h1>Unable to load result</h1>
          <p>{result.error}</p>
          <Link href="/quiz/history" className="btn-primary">
            View history
          </Link>
        </div>
      </main>
    );
  }

  const attempt = result.data;

  return (
    <main className="quiz-result-main">
      <header className="quiz-result-heading">
        <div>
          <p className="page-heading-eyebrow">{attempt.subject}</p>
          <h1>{attempt.topicTitle}</h1>
          <p>Quiz result</p>
        </div>
        <Link href="/quiz" className="quiz-retry-button">
          <RotateCcw size={16} />
          Try another quiz
        </Link>
      </header>

      <section className="quiz-score-grid">
        <article className="quiz-score-card">
          <span>Score</span>
          <strong>{attempt.score}/{attempt.totalQuestions}</strong>
        </article>
        <article className="quiz-score-card">
          <span>Percentage</span>
          <strong>{attempt.percentage}%</strong>
        </article>
        <article className="quiz-score-card">
          <span>Time taken</span>
          <strong className="quiz-time">
            <Clock3 size={18} />
            {formatDuration(attempt.startedAt, attempt.submittedAt)}
          </strong>
        </article>
      </section>

      <section className="quiz-review">
        <h2>Answer review</h2>
        <div className="quiz-review-list">
          {attempt.answers.map((answer, index) => (
            <article
              key={answer.questionId}
              className={
                answer.isCorrect
                  ? "quiz-review-item correct"
                  : "quiz-review-item incorrect"
              }
            >
              <div className="quiz-review-status">
                {answer.isCorrect ? <Check size={18} /> : <X size={18} />}
              </div>
              <div className="quiz-review-content">
                <div className="quiz-review-meta">
                  <span>Question {index + 1}</span>
                  <span>{answer.subtopic}</span>
                </div>
                <h3>{answer.questionText}</h3>
                <p>
                  <strong>Your answer:</strong>{" "}
                  {answer.chosenOptionText
                    ? `${answer.chosenOptionLabel}. ${answer.chosenOptionText}`
                    : "Skipped"}
                </p>
                <p>
                  <strong>Correct answer:</strong>{" "}
                  {answer.correctOptionLabel}. {answer.correctOptionText}
                </p>
                <p className="quiz-explanation">
                  <strong>Why:</strong> {answer.explanation}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
