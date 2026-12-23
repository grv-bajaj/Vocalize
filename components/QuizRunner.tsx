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
  Maximize,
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
  const [hasStarted, setHasStarted] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<string | null>>(
    () => Array.from({ length: quiz.questions.length }, () => null),
  );
  const [attemptStartedAt, setAttemptStartedAt] = useState(quiz.startedAt);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(
    QUIZ_DURATION_SECONDS,
  );
  const [tabWarningOpen, setTabWarningOpen] = useState(false);
  const [focusViolationCount, setFocusViolationCount] = useState(0);
  const [autoSubmitReason, setAutoSubmitReason] = useState<
    "time-limit" | "tab-switch" | null
  >(null);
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
  const tabSwitchCount = useRef(0);
  const isFocusAway = useRef(false);
  const fullscreenRestoreButton = useRef<HTMLButtonElement>(null);

  const requestQuizFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      setIsFullscreen(true);
      setFullscreenNotice(null);
      return true;
    }

    if (!document.fullscreenEnabled) {
      setIsFullscreen(false);
      setFullscreenNotice(
        "Fullscreen is unavailable in this browser. Use a browser that supports fullscreen to take this quiz.",
      );
      return false;
    }

    try {
      await document.documentElement.requestFullscreen();
      const enteredFullscreen = Boolean(document.fullscreenElement);
      setIsFullscreen(enteredFullscreen);
      setFullscreenNotice(
        enteredFullscreen
          ? null
          : "Fullscreen did not activate. Select the button and allow fullscreen to continue.",
      );
      return enteredFullscreen;
    } catch {
      setIsFullscreen(false);
      setFullscreenNotice(
        "Fullscreen was not enabled. Select the button again and allow fullscreen to continue.",
      );
      return false;
    }
  }, []);

  const exitQuizFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      setIsFullscreen(false);
      return;
    }

    try {
      await document.exitFullscreen();
      setIsFullscreen(false);
      setFullscreenNotice(null);
    } catch {
      setFullscreenNotice(
        "Fullscreen could not be closed automatically. Press Esc to exit fullscreen.",
      );
    }
  }, []);

  const answeredCount = answers.filter((answer) => answer !== null).length;
  const unansweredCount = quiz.questions.length - answeredCount;

  const resetQuizProgress = useCallback(() => {
    submissionStarted.current = false;
    autoSubmissionStarted.current = false;
    navigationAllowed.current = false;
    backGuardEntryAdded.current = false;
    allowBackNavigation.current = false;
    pendingLeaveRef.current = null;
    tabSwitchCount.current = 0;
    isFocusAway.current = false;

    flushSync(() => {
      setCurrentIndex(0);
      setAnswers(Array.from({ length: quiz.questions.length }, () => null));
      setAttemptStartedAt(new Date().toISOString());
      setIsSubmitting(false);
      setSubmitError(null);
      setFullscreenNotice(null);
      setRemainingSeconds(QUIZ_DURATION_SECONDS);
      setTabWarningOpen(false);
      setFocusViolationCount(0);
      setAutoSubmitReason(null);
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

  const confirmLeave = useCallback(async () => {
    const destination = pendingLeaveRef.current;
    if (!destination) return;

    await exitQuizFullscreen();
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
  }, [exitQuizFullscreen, resetQuizProgress, router]);

  const beginQuiz = async () => {
    if (isStarting || hasStarted) return;

    setIsStarting(true);
    const enteredFullscreen = await requestQuizFullscreen();
    if (enteredFullscreen) {
      setAttemptStartedAt(new Date().toISOString());
      setHasStarted(true);
    }
    setIsStarting(false);
  };

  const restoreFullscreen = async () => {
    if (isStarting) return;

    setIsStarting(true);
    const enteredFullscreen = await requestQuizFullscreen();
    if (enteredFullscreen) setTabWarningOpen(false);
    setIsStarting(false);
  };

  useEffect(() => {
    const updateFullscreenState = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    updateFullscreenState();
    document.addEventListener("fullscreenchange", updateFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", updateFullscreenState);
  }, []);

  useEffect(
    () => () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch((error: unknown) => {
          console.error("Unable to exit fullscreen after leaving the quiz.", error);
        });
      }
    },
    [],
  );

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
    async (
      automatic = false,
      automaticReason: "time-limit" | "tab-switch" = "time-limit",
    ) => {
      if (submissionStarted.current) return;

      if (automatic) {
        if (autoSubmissionStarted.current) return;
        autoSubmissionStarted.current = true;
        setAutoSubmitReason(automaticReason);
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
        await exitQuizFullscreen();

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
    [answers, attemptStartedAt, exitQuizFullscreen, quiz, router],
  );

  useEffect(() => {
    if (!savedAttemptId) return;

    const redirectTimeout = window.setTimeout(() => {
      router.replace(`/quiz/attempts/${savedAttemptId}`);
    }, 5000);

    return () => window.clearTimeout(redirectTimeout);
  }, [router, savedAttemptId]);

  useEffect(() => {
    if (!hasStarted) return;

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
  }, [attemptStartedAt, handleSubmit, hasStarted]);

  useEffect(() => {
    if (!hasStarted || savedAttemptId || isSubmitting) return;

    const recordFocusLoss = () => {
      if (isFocusAway.current || submissionStarted.current) return;
      isFocusAway.current = true;
      tabSwitchCount.current += 1;
      setFocusViolationCount(tabSwitchCount.current);

      if (tabSwitchCount.current < 3) {
        setTabWarningOpen(true);
        return;
      }

      setTabWarningOpen(false);
      void handleSubmit(true, "tab-switch");
    };
    const recordFocusReturn = () => {
      isFocusAway.current = false;
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") recordFocusLoss();
      else recordFocusReturn();
    };

    window.addEventListener("blur", recordFocusLoss);
    window.addEventListener("focus", recordFocusReturn);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("blur", recordFocusLoss);
      window.removeEventListener("focus", recordFocusReturn);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [handleSubmit, hasStarted, isSubmitting, savedAttemptId]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const question = quiz.questions[currentIndex];

  if (!hasStarted) {
    return (
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-6 sm:gap-10 sm:py-10">
        <header className="flex items-start gap-4 sm:gap-6">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#fe5933]/10 text-[#fe5933] sm:size-16">
            <Maximize size={27} aria-hidden="true" />
          </div>
          <div>
            <p className="page-heading-eyebrow">{quiz.subject} · Timed quiz</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {quiz.topicTitle}
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Take a moment to review the rules. Your timer starts only after
              fullscreen is active.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-y-5 border-y border-border py-5 sm:grid-cols-3 sm:gap-0">
          <div className="flex items-center gap-3 sm:border-r sm:border-border sm:px-5 sm:first:pl-0">
            <Clock className="shrink-0 text-[#fe5933]" aria-hidden="true" />
            <div>
              <p className="font-bold">{QUIZ_DURATION_SECONDS / 60} minutes</p>
              <p className="text-sm text-muted-foreground">Time limit</p>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:border-r sm:border-border sm:px-5">
            <Check className="shrink-0 text-[#fe5933]" aria-hidden="true" />
            <div>
              <p className="font-bold">{quiz.questionCount} questions</p>
              <p className="text-sm text-muted-foreground">One attempt</p>
            </div>
          </div>
          <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:pl-5">
            <CircleAlert className="shrink-0 text-[#fe5933]" aria-hidden="true" />
            <div>
              <p className="font-bold">Focus monitored</p>
              <p className="text-sm text-muted-foreground">
                Third switch submits
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="page-heading-eyebrow">Before you begin</p>
            <h2 className="mt-1 text-xl font-bold">A few things to know</h2>
          </div>
          <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <li className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fe5933]/10 text-sm font-bold text-[#fe5933]">
                01
              </span>
              <p className="pt-1 text-sm text-muted-foreground">
                The quiz opens in fullscreen. You must return to fullscreen to
                continue answering if you exit it.
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fe5933]/10 text-sm font-bold text-[#fe5933]">
                02
              </span>
              <p className="pt-1 text-sm text-muted-foreground">
                The {QUIZ_DURATION_SECONDS / 60}-minute timer keeps running
                while you are away and answers submit when time expires.
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fe5933]/10 text-sm font-bold text-[#fe5933]">
                03
              </span>
              <p className="pt-1 text-sm text-muted-foreground">
                Your first two tab or window switches show a warning. A third
                switch submits your current answers.
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fe5933]/10 text-sm font-bold text-[#fe5933]">
                04
              </span>
              <p className="pt-1 text-sm text-muted-foreground">
                Browsers cannot block tab switching, but this quiz detects it
                and applies the warning limit.
              </p>
            </li>
          </ol>
        </div>

        {fullscreenNotice && (
          <p className="border-l-2 border-[#fe5933] pl-4 text-sm text-red-600 dark:text-red-400" role="alert">
            {fullscreenNotice}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Ready when you are. The clock starts on entry.
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-5 font-semibold text-foreground transition-colors hover:text-[#fe5933]"
            onClick={() => router.push("/quiz")}
            disabled={isStarting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
            onClick={() => void beginQuiz()}
            disabled={isStarting}
          >
            <Maximize size={16} aria-hidden="true" />
            {isStarting
              ? "Entering fullscreen..."
              : fullscreenNotice
                ? "Try fullscreen again"
                : "Enter fullscreen & start"}
          </button>
          </div>
        </div>
      </section>
    );
  }

  const fullscreenGateOpen =
    hasStarted && !isFullscreen && !savedAttemptId && !isSubmitting;

  return (
    <div className="quiz-runner">
      <div
        className="flex flex-col gap-4"
        inert={fullscreenGateOpen}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-2 text-sm"
          role="status"
          aria-live="polite"
          aria-label={`Focus warnings used: ${Math.min(focusViolationCount, 2)} of 2. A third focus loss submits the quiz.`}
        >
          <span className="flex items-center gap-2 font-semibold">
            <CircleAlert size={16} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
            Focus warnings
          </span>
          <span className="font-bold tabular-nums">
            {Math.min(focusViolationCount, 2)} / 2 used
          </span>
          <span className="text-muted-foreground">
            {focusViolationCount >= 3
              ? "Submitting after the third focus loss..."
              : "A third tab or window switch submits the quiz."}
          </span>
        </div>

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

      {fullscreenNotice && (
        <p className="quiz-submit-error" role="status">
          {fullscreenNotice}
        </p>
      )}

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
      </div>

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

      {tabWarningOpen && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-amber-500/30 bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quiz-focus-warning-title"
            aria-describedby="quiz-focus-warning-description"
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <CircleAlert size={30} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
              Focus warning
            </span>
            <h2
              id="quiz-focus-warning-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              You left the quiz
            </h2>
            <p
              id="quiz-focus-warning-description"
              className="mt-2 text-muted-foreground"
            >
              This is warning {Math.min(focusViolationCount, 2)} of 2. A third
              tab or window switch automatically submits your current answers.
              The timer is still running.
            </p>
            <button
              type="button"
              className="btn-primary mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-5"
              autoFocus
              onClick={() => setTabWarningOpen(false)}
            >
              Return to quiz
            </button>
          </section>
        </div>
      )}

      {fullscreenGateOpen && (
        <div className="fixed inset-0 z-[1100] grid place-items-center bg-black/70 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-[#fe5933]/35 bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="quiz-fullscreen-title"
            aria-describedby="quiz-fullscreen-description"
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                event.preventDefault();
                fullscreenRestoreButton.current?.focus();
              }
            }}
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-[#fe5933]/10 text-[#fe5933]">
              <Maximize size={30} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-[#fe5933]/10 px-3 py-1 text-sm font-semibold text-[#fe5933]">
              Quiz paused
            </span>
            <h2
              id="quiz-fullscreen-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              Return to fullscreen
            </h2>
            <p
              id="quiz-fullscreen-description"
              className="mt-2 text-muted-foreground"
            >
              You cannot answer or navigate the quiz outside fullscreen. The
              timer continues while paused. Use the button below to resume.
              {focusViolationCount > 0 &&
                ` You have used ${Math.min(focusViolationCount, 2)} of 2 focus warnings; a third switch will submit your answers.`}
            </p>
            {fullscreenNotice && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
                {fullscreenNotice}
              </p>
            )}
            <button
              ref={fullscreenRestoreButton}
              type="button"
              className="btn-primary mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
              autoFocus
              disabled={isStarting}
              onClick={() => void restoreFullscreen()}
            >
              <Maximize size={16} aria-hidden="true" />
              {isStarting ? "Restoring fullscreen..." : "Resume in fullscreen"}
            </button>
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
              {autoSubmitReason === "tab-switch"
                ? "Quiz submitted"
                : "Time&apos;s up!"}
            </h2>
            <p
              id="quiz-time-up-description"
              className="mt-2 text-muted-foreground"
            >
              {autoSubmitReason === "tab-switch"
                ? "Your answers were automatically submitted after a second tab or window switch. We'll take you to your result in 5 seconds."
                : "Your answers have been submitted and saved. We&apos;ll take you to your result in 5 seconds."}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
