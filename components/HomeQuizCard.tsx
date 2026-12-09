import Link from "next/link";
import { ArrowRight, BarChart3, Clock3 } from "lucide-react";
import type {
  QuizHistoryAttempt,
  QuizTopicProgress,
} from "@/lib/actions/quiz.actions";

interface HomeQuizCardProps {
  attempts: QuizHistoryAttempt[];
  progress: QuizTopicProgress[];
  classNames?: string;
}

export function HomeQuizCard({
  attempts,
  progress,
  classNames,
}: HomeQuizCardProps) {
  const latest = attempts[0];
  const average = progress.length
    ? Math.round(
        progress.reduce((sum, topic) => sum + topic.average, 0) /
          progress.length,
      )
    : 0;

  return (
    <section className={`companion-list home-quiz-card ${classNames ?? ""}`}>
      <div className="home-quiz-content">
        <p className="page-heading-eyebrow">Knowledge check</p>
        <h2>{latest ? "Continue with a quiz" : "Test what you know"}</h2>
        <p>
          {latest
            ? `Last attempt: ${latest.topicTitle} - ${latest.percentage}%`
            : "Take a 30-question quiz and get instant feedback."}
        </p>
      </div>
      {attempts.length > 0 && (
        <div className="home-quiz-stats" aria-label="Quiz summary">
          <span>
            <BarChart3 size={15} />
            <strong>{average}%</strong>
            average
          </span>
          <span>
            <Clock3 size={15} />
            <strong>{attempts.length}</strong>
            attempts
          </span>
        </div>
      )}
      <div className="home-quiz-actions">
        <Link href="/quiz" className="btn-primary">
          Browse quizzes
          <ArrowRight size={15} />
        </Link>
        {attempts.length > 0 && (
          <Link href="/quiz/history" className="quiz-secondary-link">
            View history
          </Link>
        )}
      </div>
    </section>
  );
}
