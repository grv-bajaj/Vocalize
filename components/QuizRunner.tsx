"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import {
  Check,
  CircleAlert,
  CircleCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
} from "lucide-react";
import type { QuizStarted } from "@/lib/actions/quiz.actions";
import { submitQuiz } from "@/lib/actions/quiz.actions";
import {
  getRemainingQuizSeconds,
  QUIZ_DURATION_SECONDS,
} from "@/lib/quiz/timer";

interface QuizRunnerProps {
  quiz: QuizStarted;
}

type LeaveDestination =
  | { kind: "back" }
  | { kind: "link"; href: string };

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function QuizRunner({ quiz }: QuizRunnerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<string | null>>(
    () => Array.from({ length: quiz.questions.length }, () => null),
  );
  const [attemptStartedAt, setAttemptStartedAt] = useState(quiz.startedAt);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(
    QUIZ_DURATION_SECONDS,
  );
  const [submitConfirmationOpen, setSubmitConfirmationOpen] = useState(false);
  const [leaveConfirmation, setLeaveConfirmation] =
    useState<LeaveDestination | null>(null);
  const [savedAttemptId, setSavedAttemptId] = useState<string | null>(null);
  const submissionStarted = useRef(false);
  const autoSubmissionStarted = useRef(false);
  const navigationAllowed = useRef(false);
  const backGuardEntryAdded = useRef(false);
  const allowBackNavigation = useRef(false);
  const pendingLeaveRef = useRef<LeaveDestination | null>(null);

  const answeredCount = answers.filter((answer) => answer !== null).length;
  const unansweredCount = quiz.questions.length - answeredCount;

  const resetQuizProgress = useCallback(() => {
    submissionStarted.current = false;
    autoSubmissionStarted.current = false;
    navigationAllowed.current = false;
    backGuardEntryAdded.current = false;
    allowBackNavigation.current = false;
    pendingLeaveRef.current = null;

    flushSync(() => {
      setCurrentIndex(0);
      setAnswers(Array.from({ length: quiz.questions.length }, () => null));
      setAttemptStartedAt(new Date().toISOString());
      setIsSubmitting(false);
      setSubmitError(null);
      setRemainingSeconds(QUIZ_DURATION_SECONDS);
      setSubmitConfirmationOpen(false);
      setLeaveConfirmation(null);
      setSavedAttemptId(null);
    });
  }, [quiz.questions.length]);

  const askToLeave = useCallback((destination: LeaveDestination) => {
    if (pendingLeaveRef.current) return;
    setSubmitConfirmationOpen(false);
    pendingLeaveRef.current = destination;
    setLeaveConfirmation(destination);
  }, []);

  const cancelLeave = useCallback(() => {
    const destination = pendingLeaveRef.current;
    pendingLeaveRef.current = null;
    setLeaveConfirmation(null);

    if (destination?.kind === "back") {
      window.history.forward();
    }
  }, []);

  const confirmLeave = useCallback(() => {
    const destination = pendingLeaveRef.current;
    if (!destination) return;

    resetQuizProgress();

    if (destination.kind === "back") {
      allowBackNavigation.current = true;
      window.history.back();
      return;
    }

    const url = new URL(destination.href, window.location.href);
    navigationAllowed.current = true;
    if (url.origin === window.location.origin) {
      router.push(`${url.pathname}${url.search}${url.hash}`);
    } else if (url.protocol === "http:" || url.protocol === "https:") {
      allowBackNavigation.current = true;
      window.location.assign(url.href);
    }
  }, [resetQuizProgress, router]);

  useEffect(() => {
    if (answeredCount === 0 || backGuardEntryAdded.current) return;

    // Keep a same-URL history entry so browser Back can be confirmed first.
    window.history.pushState(
      { ...window.history.state, __vocalizeQuizBackGuard: quiz.attemptKey },
      "",
      window.location.href,
    );
    backGuardEntryAdded.current = true;
  }, [answeredCount, quiz.attemptKey]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (allowBackNavigation.current || navigationAllowed.current) {
        allowBackNavigation.current = false;
        return;
      }

      if (pendingLeaveRef.current) {
        event.stopImmediatePropagation();
        window.history.forward();
        return;
      }

      if (event.state?.__vocalizeQuizBackGuard === quiz.attemptKey) {
        event.stopImmediatePropagation();
        return;
      }

      if (answeredCount === 0) {
        resetQuizProgress();
        return;
      }

      event.stopImmediatePropagation();
      askToLeave({ kind: "back" });
    };

    window.addEventListener("popstate", handlePopState, true);
    return () => window.removeEventListener("popstate", handlePopState, true);
  }, [answeredCount, askToLeave, quiz.attemptKey, resetQuizProgress]);

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        navigationAllowed.current ||
        pendingLeaveRef.current
      ) {
        return;
      }

      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (
        !link ||
        link.hasAttribute("download") ||
        (link.target && link.target.toLowerCase() !== "_self")
      ) {
        return;
      }

      const destination = new URL(link.href, window.location.href);
      if (destination.protocol !== "http:" && destination.protocol !== "https:") {
        return;
      }

      if (
        destination.origin === window.location.origin &&
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }

      if (answeredCount === 0) {
        resetQuizProgress();
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      askToLeave({ kind: "link", href: destination.href });
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () =>
      document.removeEventListener("click", handleDocumentClick, true);
  }, [answeredCount, askToLeave, resetQuizProgress]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (
        answeredCount === 0 ||
        navigationAllowed.current ||
        allowBackNavigation.current
      ) {
        return;
      }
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

  const handleSubmit = useCallback(
    async (automatic = false) => {
      if (submissionStarted.current) return;

      if (automatic) {
        if (autoSubmissionStarted.current) return;
        autoSubmissionStarted.current = true;
      }

      setSubmitConfirmationOpen(false);
      submissionStarted.current = true;
      setIsSubmitting(true);
      setSubmitError(null);
      let submitted = false;

      try {
        const result = await submitQuiz({
          topicId: quiz.topicId,
          startedAt: attemptStartedAt,
          answers: quiz.questions.map((question, index) => ({
            questionId: question.id,
            selectedOptionId: answers[index],
          })),
        });

        if (!result.ok) {
          setSubmitError(result.error);
          return;
        }

        submitted = true;
        navigationAllowed.current = true;

        if (automatic) {
          setSavedAttemptId(result.data.attemptId);
        } else {
          router.push(`/quiz/attempts/${result.data.attemptId}`);
        }
      } catch (error) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : "Unable to submit the quiz. Please try again.",
        );
      } finally {
        setIsSubmitting(false);
        if (!submitted) submissionStarted.current = false;
      }
    },
    [answers, attemptStartedAt, quiz, router],
  );

  useEffect(() => {
    if (!savedAttemptId) return;

    const redirectTimeout = window.setTimeout(() => {
      router.replace(`/quiz/attempts/${savedAttemptId}`);
    }, 5000);

    return () => window.clearTimeout(redirectTimeout);
  }, [router, savedAttemptId]);

  useEffect(() => {
    const updateRemainingTime = () => {
      const remaining = getRemainingQuizSeconds(attemptStartedAt);
      setRemainingSeconds(remaining);

      if (remaining === 0) void handleSubmit(true);
    };

    const initialUpdateId = window.setTimeout(updateRemainingTime, 0);
    const intervalId = window.setInterval(updateRemainingTime, 1000);
    return () => {
      window.clearTimeout(initialUpdateId);
      window.clearInterval(intervalId);
    };
  }, [attemptStartedAt, handleSubmit]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const question = quiz.questions[currentIndex];

  return (
    <div className="quiz-runner">
      <header className="quiz-runner-header">
        <div>
          <p className="page-heading-eyebrow">{quiz.subject}</p>
          <h1>{quiz.topicTitle}</h1>
        </div>
        <div className="quiz-runner-controls">
          <div
            className={
              remainingSeconds <= 60 ? "quiz-timer urgent" : "quiz-timer"
            }
            role="timer"
            aria-label={`Time remaining: ${formatTime(remainingSeconds)}`}
          >
            <Clock size={16} aria-hidden="true" />
            <span>Time left</span>
            <strong>{formatTime(remainingSeconds)}</strong>
          </div>
          <div className="quiz-progress-count">
            {answeredCount}/{quiz.questionCount} answered
          </div>
          <button
            type="button"
            className="btn-primary quiz-submit-button"
            onClick={() => setSubmitConfirmationOpen(true)}
            disabled={isSubmitting || savedAttemptId !== null}
          >
            <Send size={16} />
            {isSubmitting
              ? "Submitting..."
              : savedAttemptId !== null
                ? "Saved"
                : "Submit quiz"}
          </button>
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
            disabled={isSubmitting}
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

        <fieldset className="quiz-options" disabled={isSubmitting}>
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
          disabled={currentIndex === 0 || isSubmitting}
        >
          <ChevronLeft size={17} />
          Previous
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() =>
            setCurrentIndex((index) =>
              Math.min(quiz.questions.length - 1, index + 1),
            )
          }
          disabled={
            currentIndex === quiz.questions.length - 1 || isSubmitting
          }
        >
          Next
          <ChevronRight size={17} />
        </button>
      </footer>

      {submitConfirmationOpen && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quiz-submit-title"
            aria-describedby="quiz-submit-description"
            onKeyDown={(event) => {
              if (event.key === "Escape") setSubmitConfirmationOpen(false);
            }}
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-[#fe5933]/10 text-[#fe5933]">
              <Send size={28} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-[#fe5933]/10 px-3 py-1 text-sm font-semibold text-[#fe5933]">
              Confirm submission
            </span>
            <h2
              id="quiz-submit-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              Submit this quiz?
            </h2>
            <p
              id="quiz-submit-description"
              className="mt-2 text-muted-foreground"
            >
              {unansweredCount > 0
                ? `You have ${unansweredCount} unanswered question${unansweredCount === 1 ? "" : "s"}. They will be marked incorrect when you submit.`
                : "Your answers will be saved, and you will not be able to change them after submission."}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-5 font-semibold text-foreground transition-colors hover:bg-muted"
                autoFocus
                onClick={() => setSubmitConfirmationOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
                onClick={() => void handleSubmit()}
              >
                <Send size={16} aria-hidden="true" />
                Submit quiz
              </button>
            </div>
          </section>
        </div>
      )}

      {leaveConfirmation && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quiz-leave-title"
            aria-describedby="quiz-leave-description"
            onKeyDown={(event) => {
              if (event.key === "Escape") cancelLeave();
            }}
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <CircleAlert size={30} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
              Unsaved answers
            </span>
            <h2
              id="quiz-leave-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              Leave this quiz?
            </h2>
            <p
              id="quiz-leave-description"
              className="mt-2 text-muted-foreground"
            >
              You have {answeredCount} unsubmitted answer
              {answeredCount === 1 ? "" : "s"}. If you leave now, this attempt
              and all your selected answers will be lost.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-5 font-semibold text-red-600 transition-colors hover:bg-red-500/15 dark:text-red-400"
                onClick={confirmLeave}
              >
                Leave quiz
              </button>
              <button
                type="button"
                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
                autoFocus
                onClick={cancelLeave}
              >
                Stay in quiz
              </button>
            </div>
          </section>
        </div>
      )}

      {savedAttemptId && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="dialog"
            aria-live="assertive"
            aria-modal="true"
            aria-labelledby="quiz-time-up-title"
            aria-describedby="quiz-time-up-description"
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CircleCheck size={32} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Attempt saved
            </span>
            <h2
              id="quiz-time-up-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              Time&apos;s up!
            </h2>
            <p
              id="quiz-time-up-description"
              className="mt-2 text-muted-foreground"
            >
              Your answers have been submitted and saved. We&apos;ll take you
              to your result in 5 seconds.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
