import Link from "next/link";
import {
  getAttemptResult,
  getRevisionNotes,
  getMindMap,
} from "@/lib/actions/quiz.actions";
import { QuizAttemptTabs } from "@/components/QuizAttemptTabs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quiz Results",
};

interface QuizAttemptPageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function QuizAttemptPage({
  params,
}: QuizAttemptPageProps) {
  const { attemptId } = await params;
  const result = await getAttemptResult(attemptId);

  if (!result.ok) {
    return (
      <main>
        <div className="quiz-empty" role="alert">
          <h1>Unable to load result</h1>
          <p>{result.error}</p>
          <Link href="/quiz/history" className="btn-primary">
            View history
          </Link>
        </div>
      </main>
    );
  }

  const attempt = result.data;
  const [notesResult, mindMapResult] = await Promise.all([
    getRevisionNotes(attempt.attemptId),
    getMindMap(attempt.attemptId),
  ]);

  return (
    <main className="quiz-result-main">
      <QuizAttemptTabs
        attempt={attempt}
        initialNotes={notesResult.ok ? notesResult.data : null}
        initialMindMap={mindMapResult.ok ? mindMapResult.data : null}
      />
    </main>
  );
}
