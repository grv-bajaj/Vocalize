"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, History, TrendingUp } from "lucide-react";
import type {
  QuizHistoryAttempt,
  QuizTopicProgress,
} from "@/lib/actions/quiz.actions";

interface QuizHistoryViewProps {
  history: QuizHistoryAttempt[];
  progress: QuizTopicProgress[];
}

function ProgressChart({ attempts }: { attempts: QuizTopicProgress["attempts"] }) {
  const width = 300;
  const height = 140;
  const padding = 18;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;
  const points = attempts.map((attempt, index) => {
    const x =
      attempts.length === 1
        ? width / 2
        : padding + (index / (attempts.length - 1)) * usableWidth;
    const y = padding + ((100 - attempt.percentage) / 100) * usableHeight;
    return { x, y, percentage: attempt.percentage };
  });
  const polyline = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <svg
      className="quiz-progress-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Quiz percentage trend"
    >
      {[25, 50, 75, 100].map((value) => {
        const y = padding + ((100 - value) / 100) * usableHeight;
        return (
          <g key={value}>
            <line
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              className="quiz-chart-grid"
            />
            <text x={2} y={y + 4} className="quiz-chart-label">
              {value}
            </text>
          </g>
        );
      })}
      {points.length > 1 && (
        <polyline points={polyline} className="quiz-chart-line" />
      )}
      {points.map((point, index) => (
        <circle
          key={attempts[index].attemptId}
          cx={point.x}
          cy={point.y}
          r="5"
          className="quiz-chart-point"
        >
          <title>{point.percentage}%</title>
        </circle>
      ))}
    </svg>
  );
}

export function QuizHistoryView({
  history,
  progress,
}: QuizHistoryViewProps) {
  const [topicFilter, setTopicFilter] = useState("all");
  const [firstAttemptId, setFirstAttemptId] = useState(
    history[0]?.id ?? "",
  );
  const [secondAttemptId, setSecondAttemptId] = useState(
    history[1]?.id ?? history[0]?.id ?? "",
  );

  const topics = useMemo(
    () =>
      Array.from(
        new Map(
          history.map((attempt) => [
            attempt.topicId,
            attempt.topicTitle,
          ]),
        ).entries(),
      ),
    [history],
  );

  const filteredHistory =
    topicFilter === "all"
      ? history
      : history.filter((attempt) => attempt.topicId === topicFilter);

  const firstAttempt =
    history.find((attempt) => attempt.id === firstAttemptId) ?? null;
  const secondAttempt =
    history.find((attempt) => attempt.id === secondAttemptId) ?? null;

  return (
    <div className="quiz-history-layout">
      <section className="quiz-progress-section">
        <div className="quiz-section-heading">
          <div>
            <p className="page-heading-eyebrow">Learning progress</p>
            <h2>Topic overview</h2>
          </div>
          <TrendingUp size={20} />
        </div>

        {progress.length === 0 ? (
          <div className="quiz-history-empty">
            <p>Complete a quiz to start tracking progress.</p>
          </div>
        ) : (
          <div className="quiz-progress-grid">
            {progress.map((topic) => (
              <article className="quiz-progress-card" key={topic.topicId}>
                <div className="quiz-progress-card-heading">
                  <div>
                    <span>{topic.subject}</span>
                    <h3>{topic.topicTitle}</h3>
                  </div>
                  <span
                    className={
                      topic.improvement >= 0
                        ? "quiz-improvement positive"
                        : "quiz-improvement negative"
                    }
                  >
                    {topic.improvement >= 0 ? "+" : ""}
                    {topic.improvement}%
                  </span>
                </div>
                <ProgressChart attempts={topic.attempts} />
                <div className="quiz-progress-stats">
                  <span><strong>{topic.attemptsCount}</strong> attempts</span>
                  <span><strong>{topic.best}%</strong> best</span>
                  <span><strong>{topic.average}%</strong> average</span>
                  <span><strong>{topic.latest}%</strong> latest</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {history.length >= 2 && (
        <section className="quiz-compare-section">
          <h2>Compare attempts</h2>
          <div className="quiz-compare-controls">
            <label>
              <span>Attempt A</span>
              <select
                value={firstAttemptId}
                onChange={(event) => setFirstAttemptId(event.target.value)}
              >
                {history.map((attempt) => (
                  <option value={attempt.id} key={attempt.id}>
                    {attempt.topicTitle} - {attempt.percentage}%
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Attempt B</span>
              <select
                value={secondAttemptId}
                onChange={(event) => setSecondAttemptId(event.target.value)}
              >
                {history.map((attempt) => (
                  <option value={attempt.id} key={attempt.id}>
                    {attempt.topicTitle} - {attempt.percentage}%
                  </option>
                ))}
              </select>
            </label>
          </div>

          {firstAttempt && secondAttempt && (
            <div className="quiz-compare-grid">
              {[firstAttempt, secondAttempt].map((attempt, index) => (
                <article className="quiz-compare-card" key={attempt.id}>
                  <span>Attempt {index === 0 ? "A" : "B"}</span>
                  <h3>{attempt.topicTitle}</h3>
                  <strong>{attempt.score}/{attempt.totalQuestions}</strong>
                  <p>{attempt.percentage}%</p>
                  <Link href={`/quiz/attempts/${attempt.id}`}>
                    Review attempt
                    <ArrowUpRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="quiz-history-section">
        <div className="quiz-history-heading">
          <div className="quiz-section-heading">
            <div>
              <p className="page-heading-eyebrow">Saved attempts</p>
              <h2>Quiz history</h2>
            </div>
            <History size={20} />
          </div>
          <label className="quiz-filter">
            <span className="sr-only">Filter history by topic</span>
            <select
              value={topicFilter}
              onChange={(event) => setTopicFilter(event.target.value)}
            >
              <option value="all">All topics</option>
              {topics.map(([topicId, topicTitle]) => (
                <option value={topicId} key={topicId}>
                  {topicTitle}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="quiz-history-empty">
            <p>No quiz attempts found.</p>
            <Link href="/quiz" className="btn-primary">
              Start a quiz
            </Link>
          </div>
        ) : (
          <div className="quiz-history-table">
            {filteredHistory.map((attempt) => (
              <Link
                href={`/quiz/attempts/${attempt.id}`}
                className="quiz-history-row"
                key={attempt.id}
              >
                <div>
                  <span className="quiz-history-subject">
                    {attempt.subject}
                  </span>
                  <strong>{attempt.topicTitle}</strong>
                </div>
                <div>
                  <span>Score</span>
                  <strong>{attempt.score}/{attempt.totalQuestions}</strong>
                </div>
                <div>
                  <span>Percentage</span>
                  <strong>{attempt.percentage}%</strong>
                </div>
                <div>
                  <span>Submitted</span>
                  <strong>
                    {new Date(attempt.submittedAt).toLocaleDateString()}
                  </strong>
                </div>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
