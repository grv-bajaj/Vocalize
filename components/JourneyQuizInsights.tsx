import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChartNoAxesColumnIncreasing,
  Target,
} from "lucide-react";
import type {
  QuizHistoryAttempt,
  QuizTopicProgress,
} from "@/lib/actions/quiz.actions";

interface JourneyQuizInsightsProps {
  history: QuizHistoryAttempt[];
  progress: QuizTopicProgress[];
}

export function JourneyQuizInsights({
  history,
  progress,
}: JourneyQuizInsightsProps) {
  const latest = history[0];
  const average = progress.length
    ? Math.round(
        progress.reduce((sum, topic) => sum + topic.average, 0) /
          progress.length,
      )
    : 0;
  const best = progress.length
    ? Math.max(...progress.map((topic) => topic.best))
    : 0;
  const improvement = progress.length
    ? progress.reduce((sum, topic) => sum + topic.improvement, 0) /
      progress.length
    : 0;

  return (
    <section className="journey-quiz-card">

      {history.length === 0 ? (
        <div className="journey-quiz-empty">
          <Target size={26} />
          <div>
            <h3>Start your first quiz</h3>
            <p>Track scores, improvements, and strong subjects over time.</p>
          </div>
          <Link href="/quiz" className="btn-primary">
            Take a quiz
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <>
          <div className="journey-quiz-stats">
            <article>
              <Award size={18} />
              <div>
                <span>Best score</span>
                <strong>{best}%</strong>
              </div>
            </article>
            <article>
              <ChartNoAxesColumnIncreasing size={18} />
              <div>
                <span>Average</span>
                <strong>{average}%</strong>
              </div>
            </article>
            <article>
              <Target size={18} />
              <div>
                <span>Recent change</span>
                <strong>
                  {improvement >= 0 ? "+" : ""}
                  {Math.round(improvement)}%
                </strong>
              </div>
            </article>
          </div>
          {latest && (
            <div className="journey-quiz-latest">
              <div>
                <span>Latest quiz</span>
                <strong>{latest.topicTitle}</strong>
                <p>{latest.percentage}% - {latest.score}/{latest.totalQuestions} correct</p>
              </div>
              <Link href={`/quiz/attempts/${latest.id}`}>
                Review
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
          <Link href="/quiz/history" className="journey-quiz-history-link">
            View all quiz insights
            <ArrowRight size={15} />
          </Link>
        </>
      )}
    </section>
  );
}
