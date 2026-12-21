"use client";

import CompanionComponent from "@/components/CompanionComponent";
import { getSubjectColor } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { CircleAlert, Clock3 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type CompanionSessionViewProps = CompanionComponentProps;
type LeaveDestination =
  | { kind: "back" }
  | { kind: "link"; href: string };

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

const CompanionSessionView = (props: CompanionSessionViewProps) => {
  const router = useRouter();
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [leaveConfirmation, setLeaveConfirmation] =
    useState<LeaveDestination | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [canConfirmLeave, setCanConfirmLeave] = useState(false);
  const pendingLeaveRef = useRef<LeaveDestination | null>(null);
  const backNavigationPending = useRef(false);
  const allowBackNavigation = useRef(false);
  const isSessionActive = remainingSeconds !== null;

  const handleTimerChange = useCallback((seconds: number | null) => {
    setRemainingSeconds(seconds);
    if (seconds !== null) setSessionEnded(false);
  }, []);

  const handleSessionEnd = useCallback(() => {
    setRemainingSeconds(null);
    setSessionEnded(true);
  }, []);

  const askToLeave = useCallback((destination: LeaveDestination) => {
    if (pendingLeaveRef.current) return;
    pendingLeaveRef.current = destination;
    setLeaveConfirmation(destination);
    setLeaveError(null);
    setCanConfirmLeave(destination.kind !== "back");
  }, []);

  const cancelLeave = useCallback(() => {
    pendingLeaveRef.current = null;
    setLeaveConfirmation(null);
    setLeaveError(null);
  }, []);

  const confirmLeave = useCallback(async () => {
    const destination = pendingLeaveRef.current;
    if (!destination || !canConfirmLeave) return;

    try {
      if (isSessionActive) await vapi.stop();

      pendingLeaveRef.current = null;
      setLeaveConfirmation(null);
      setLeaveError(null);

      if (destination.kind === "back") {
        allowBackNavigation.current = true;
        window.history.back();
        return;
      }

      const url = new URL(destination.href, window.location.href);
      if (url.origin === window.location.origin) {
        router.push(`${url.pathname}${url.search}${url.hash}`);
      } else if (url.protocol === "http:" || url.protocol === "https:") {
        window.location.assign(url.href);
      }
    } catch (error) {
      console.error("Failed to end the session before leaving", error);
      setLeaveError("The session could not be ended. Please try again.");
    }
  }, [canConfirmLeave, isSessionActive, router]);

  useEffect(() => {
    if (!isSessionActive) return;

    const handlePopState = (event: PopStateEvent) => {
      if (allowBackNavigation.current) {
        allowBackNavigation.current = false;
        return;
      }

      if (backNavigationPending.current) {
        backNavigationPending.current = false;
        setCanConfirmLeave(true);
        return;
      }

      event.stopImmediatePropagation();
      backNavigationPending.current = true;
      askToLeave({ kind: "back" });
      window.history.forward();
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        pendingLeaveRef.current ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const link = event.target.closest("a");
      if (
        !link ||
        link.hasAttribute("download") ||
        (link.target && link.target.toLowerCase() !== "_self")
      ) {
        return;
      }

      const destination = new URL(link.href, window.location.href);
      if (
        (destination.protocol !== "http:" && destination.protocol !== "https:") ||
        (destination.origin === window.location.origin &&
          destination.pathname === window.location.pathname &&
          destination.search === window.location.search &&
          destination.hash === window.location.hash)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      askToLeave({ kind: "link", href: destination.href });
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("popstate", handlePopState, true);
    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("popstate", handlePopState, true);
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [askToLeave, isSessionActive]);

  const durationLabel = sessionEnded
    ? "Session ended"
    : remainingSeconds === null
      ? `${props.duration} minutes`
      : `Time left: ${formatTime(remainingSeconds)}`;

  return (
    <>
      <article className="flex rounded-border justify-between p-6 max-md:flex-col">
        <div className="flex items-center gap-2">
          <div
            className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden"
            style={{ backgroundColor: getSubjectColor(props.subject) }}
          >
            <Image
              src={`/icons/${props.subject}.svg`}
              alt={props.subject}
              width={35}
              height={35}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <p className="font-bold text-2xl">{props.name}</p>
              <div className="subject-badge max-sm:hidden">{props.subject}</div>
            </div>
            <p className="text-lg">{props.topic}</p>
          </div>
        </div>
        <div
          className="session-duration items-center gap-2 text-2xl max-md:hidden"
          aria-live="off"
        >
          <Clock3 size={20} />
          {durationLabel}
        </div>
      </article>

      <CompanionComponent
        {...props}
        onSessionTimerChange={handleTimerChange}
        onSessionEnd={handleSessionEnd}
      />
      {leaveConfirmation && (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/55 p-5 backdrop-blur-md">
          <section
            className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center text-card-foreground shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="companion-leave-title"
            aria-describedby="companion-leave-description"
            onKeyDown={(event) => {
              if (event.key === "Escape") cancelLeave();
            }}
          >
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <CircleAlert size={30} aria-hidden="true" />
            </div>
            <span className="inline-flex rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
              Session in progress
            </span>
            <h2
              id="companion-leave-title"
              className="mt-4 text-2xl font-bold text-foreground"
            >
              Leave this session?
            </h2>
            <p
              id="companion-leave-description"
              className="mt-2 text-muted-foreground"
            >
              Leaving will end your voice session. It will be saved to Recent
              Sessions, but you will need to start a new session to continue.
            </p>
            {leaveError && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {leaveError}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-5 font-semibold text-red-600 transition-colors hover:bg-red-500/15 dark:text-red-400"
                onClick={() => void confirmLeave()}
                disabled={!canConfirmLeave}
              >
                Leave session
              </button>
              <button
                type="button"
                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5"
                autoFocus
                onClick={cancelLeave}
              >
                Stay here
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};

export default CompanionSessionView;
