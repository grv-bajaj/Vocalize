"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LoadingIntro from "@/components/LoadingIntro";

type IntroStage = "hidden" | "showing" | "exiting";

const LAST_PATHNAME_KEY = "vocalize-last-pathname";

export default function HomeNavigationIntro() {
  const pathname = usePathname();
  const [stage, setStage] = useState<IntroStage>("hidden");

  useEffect(() => {
    const timers: number[] = [];
    const previousPathname = window.sessionStorage.getItem(LAST_PATHNAME_KEY);
    window.sessionStorage.setItem(LAST_PATHNAME_KEY, pathname);

    if (
      previousPathname &&
      previousPathname !== "/" &&
      pathname === "/" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      timers.push(window.setTimeout(() => setStage("showing"), 0));
      timers.push(window.setTimeout(() => setStage("exiting"), 1100));
      timers.push(window.setTimeout(() => setStage("hidden"), 1380));
    }

    return () => {
      timers.forEach(window.clearTimeout);
    };
  }, [pathname]);

  if (pathname !== "/" || stage === "hidden") return null;

  return <LoadingIntro isExiting={stage === "exiting"} isNavigationIntro />;
}
