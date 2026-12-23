"use client";

import { useEffect, useState } from "react";
import LoadingIntro from "@/components/LoadingIntro";

type IntroStage = "hidden" | "showing" | "exiting";

const PENDING_INTRO_KEY = "vocalize-home-intro-pending";

export default function HomeNavigationIntro() {
  const [stage, setStage] = useState<IntroStage>("hidden");

  useEffect(() => {
    const timers: number[] = [];
    const startIntro = (delay = 0) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      timers.push(window.setTimeout(() => setStage("showing"), delay));
      timers.push(window.setTimeout(() => setStage("exiting"), delay + 1100));
      timers.push(window.setTimeout(() => setStage("hidden"), delay + 1380));
    };

    const handleHomeNavigation = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        window.location.pathname === "/"
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element) || !target.closest('a[href="/"]')) return;

      window.sessionStorage.setItem(PENDING_INTRO_KEY, "1");
      startIntro(100);
      timers.push(
        window.setTimeout(() => window.sessionStorage.removeItem(PENDING_INTRO_KEY), 2000),
      );
    };

    document.addEventListener("click", handleHomeNavigation, true);

    if (window.sessionStorage.getItem(PENDING_INTRO_KEY) === "1") {
      window.sessionStorage.removeItem(PENDING_INTRO_KEY);
      startIntro();
    }

    return () => {
      document.removeEventListener("click", handleHomeNavigation, true);
      timers.forEach(window.clearTimeout);
    };
  }, []);

  if (stage === "hidden") return null;

  return <LoadingIntro isExiting={stage === "exiting"} isNavigationIntro />;
}
