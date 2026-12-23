import { getQuizTopics } from "@/lib/actions/quiz.actions";
import { QuizTopicList } from "@/components/QuizTopicList";
import { ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { History } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quiz Library",
};

export default async function QuizPage() {
  const result = await getQuizTopics();

  return (
    <main>
      <section className="quiz-page-heading justify-between max-sm:flex-col max-sm:items-start">
        <div className="flex items-center gap-3">
          <div className="page-heading-icon">
            <ClipboardCheck size={20} />
          </div>
          <div>
            <p className="page-heading-eyebrow">Knowledge check</p>
            <h1>Quiz Library</h1>
          </div>
        </div>
        <Link href="/quiz/history" className="quiz-history-button">
          <History size={16} />
          Quiz history
        </Link>
      </section>

      {result.ok ? (
        <QuizTopicList topics={result.data} />
      ) : (
        <div className="quiz-empty" role="alert">
          <h2>Unable to load quizzes</h2>
          <p>{result.error}</p>
        </div>
      )}
    </main>
  );
}
