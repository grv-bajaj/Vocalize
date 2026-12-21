"use client";

import CompanionsList from "@/components/CompanionsList";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const PAGE_SIZE = 3;

interface HomeRecentSessionsProps {
  companions: Companion[];
}

const HomeRecentSessions = ({ companions }: HomeRecentSessionsProps) => {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(companions.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const visibleCompanions = companions.slice(start, start + PAGE_SIZE);

  const footer = pageCount > 1 ? (
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4 max-sm:flex-col">
      <p className="text-sm text-muted-foreground">
        Showing {start + 1}-{Math.min(start + PAGE_SIZE, companions.length)} of{" "}
        {companions.length} sessions
      </p>
      <nav
        aria-label="Recently completed sessions pagination"
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setPage((current) => Math.max(current - 1, 0))}
          disabled={page === 0}
          aria-label="Previous sessions"
          className="flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>
        <span aria-live="polite" className="min-w-16 text-center text-sm">
          Page {page + 1} of {pageCount}
        </span>
        <button
          type="button"
          onClick={() =>
            setPage((current) => Math.min(current + 1, pageCount - 1))
          }
          disabled={page === pageCount - 1}
          aria-label="Next sessions"
          className="flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </nav>
    </div>
  ) : undefined;

  return (
    <CompanionsList
      title="Recently completed sessions"
      companions={visibleCompanions}
      classNames="w-full"
      footer={footer}
    />
  );
};

export default HomeRecentSessions;
