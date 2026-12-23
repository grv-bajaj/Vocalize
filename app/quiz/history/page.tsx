import {
  getAttemptHistory,
  getProgress,
} from "@/lib/actions/quiz.actions";
import { QuizHistoryView } from "@/components/QuizHistoryView";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quiz History",
};

export default async function QuizHistoryPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const [historyResult, progressResult] = await Promise.all([
    getAttemptHistory(),
    getProgress(),
  ]);

  if (!historyResult.ok) {
    return (
      <main>
        <div className="quiz-empty" role="alert">
          <h1>Unable to load quiz history</h1>
          <p>{historyResult.error}</p>
        </div>
      </main>
    );
  }

  const progress = progressResult.ok ? progressResult.data : [];

  return (
    <main className="quiz-history-main">
      <section className="quiz-page-heading">
        <div className="page-heading-icon">
          <HistoryIcon />
        </div>
        <div>
          <p className="page-heading-eyebrow">Quiz activity</p>
          <h1>History and Progress</h1>
        </div>
      </section>
      <QuizHistoryView
        history={historyResult.data}
        progress={progress}
      />
    </main>
  );
}

function HistoryIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
