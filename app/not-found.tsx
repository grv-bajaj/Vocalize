import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main
      aria-labelledby="not-found-title"
      className="fixed inset-0 z-[100] !m-0 !flex !h-dvh !w-full !max-w-none flex-col items-center justify-center !gap-0 !bg-black !px-6 !py-10 text-center text-white"
    >
      <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#fe5933]">
        Vocalize <span className="mx-2 text-white/30">/</span> Page not found
      </p>
      <p
        aria-hidden="true"
        className="font-black leading-[0.78] tracking-[-0.09em] text-white text-[clamp(8rem,28vw,18rem)]"
      >
        404
      </p>
      <h1 id="not-found-title" className="mt-8 text-3xl font-bold sm:text-5xl">
        This page doesn&apos;t exist.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
        That link may be broken, or the page may have moved. Let&apos;s get you
        back to learning.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#fe5933] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#e64d2c]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Go to homepage
        </Link>
        <Link
          href="/companions"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10"
        >
          <Compass size={16} aria-hidden="true" />
          Browse companions
        </Link>
      </div>
    </main>
  );
}
