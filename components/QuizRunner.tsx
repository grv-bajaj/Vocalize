"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Send } from "lucide-react";
import type { QuizStarted } from "@/lib/actions/quiz.actions";
import { submitQuiz } from "@/lib/actions/quiz.actions";

interface QuizRunnerProps {
  quiz: QuizStarted;
}

export function QuizRunner({ quiz }: QuizRunnerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<string | null>>(
    () => Array.from({ length: quiz.questions.length }, () => null),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const answeredCount = answers.filter((answer) => answer !== null).length;
  const unansweredCount = quiz.questions.length - answeredCount;

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (answeredCount === 0) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [answeredCount]);

  const selectAnswer = (optionId: string) => {
    setAnswers((current) =>
      current.map((answer, index) =>
        index === currentIndex ? optionId : answer,
      ),
    );
  };

  const handleSubmit = async () => {
    if (
      unansweredCount > 0 &&
      !window.confirm(
        `${unansweredCount} question${unansweredCount === 1 ? " is" : "s are"} unanswered. Submit anyway?`,
      )
    ) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitQuiz({
      topicId: quiz.topicId,
      startedAt: quiz.startedAt,
      answers: quiz.questions.map((question, index) => ({
        questionId: question.id,
        selectedOptionId: answers[index],
      })),
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    router.push(`/quiz/attempts/${result.data.attemptId}`);
  };

  const question = quiz.questions[currentIndex];

  return (
    <div className="quiz-runner">
      <header className="quiz-runner-header">
        <div>
          <p className="page-heading-eyebrow">{quiz.subject}</p>
          <h1>{quiz.topicTitle}</h1>
        </div>
        <div className="quiz-progress-count">
          {answeredCount}/{quiz.questionCount} answered
        </div>
      </header>

      <div
        className="quiz-progress"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={quiz.questionCount}
        aria-valuenow={currentIndex + 1}
        aria-label="Quiz progress"
      >
        <span
          style={{
            width: `${((currentIndex + 1) / quiz.questionCount) * 100}%`,
          }}
        />
      </div>

      <nav className="quiz-question-navigator" aria-label="Question navigator">
        {quiz.questions.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={
              index === currentIndex
                ? "quiz-question-dot current"
                : answers[index] !== null
                  ? "quiz-question-dot answered"
                  : "quiz-question-dot"
            }
            onClick={() => setCurrentIndex(index)}
            aria-label={`Question ${index + 1}${answers[index] !== null ? ", answered" : ", unanswered"}`}
          >
            {index + 1}
          </button>
        ))}
      </nav>

      <article className="quiz-question-card">
        <div className="quiz-question-meta">
          Question {currentIndex + 1} of {quiz.questionCount}
          <span>{question.subtopic}</span>
        </div>
        <h2>{question.text}</h2>

        <fieldset className="quiz-options">
          <legend className="sr-only">Choose one answer</legend>
          {question.options.map((option) => (
            <label
              key={option.id}
              className={
                answers[currentIndex] === option.id
                  ? "quiz-option selected"
                  : "quiz-option"
              }
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                value={option.id}
                checked={answers[currentIndex] === option.id}
                onChange={() => selectAnswer(option.id)}
              />
              <span className="quiz-option-label">{option.label}</span>
              <span>{option.optionText}</span>
              {answers[currentIndex] === option.id && (
                <Check size={18} className="quiz-option-check" />
              )}
            </label>
          ))}
        </fieldset>
      </article>

      {submitError && (
        <p className="quiz-submit-error" role="alert">
          {submitError}
        </p>
      )}

      <footer className="quiz-runner-actions">
        <button
          type="button"
          className="quiz-nav-button"
          onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft size={17} />
          Previous
        </button>

        {currentIndex < quiz.questions.length - 1 ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              setCurrentIndex((index) =>
                Math.min(quiz.questions.length - 1, index + 1),
              )
            }
          >
            Next
            <ChevronRight size={17} />
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            <Send size={16} />
            {isSubmitting ? "Submitting..." : "Submit quiz"}
          </button>
        )}
      </footer>
    </div>
  );
}
