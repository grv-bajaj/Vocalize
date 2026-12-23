import { startQuiz } from "@/lib/actions/quiz.actions";
import { QuizRunner } from "@/components/QuizRunner";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quiz Session",
};

interface QuizTopicPageProps {
  params: Promise<{ topicId: string }>;
}

export default async function QuizTopicPage({
  params,
}: QuizTopicPageProps) {
  const { topicId } = await params;
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const result = await startQuiz({ topicId });

  if (!result.ok) {
    return (
      <main>
        <div className="quiz-empty" role="alert">
          <h1>Unable to start quiz</h1>
          <p>{result.error}</p>
          <Link href="/quiz" className="btn-primary">
            Back to quizzes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="quiz-runner-main">
      <QuizRunner key={result.data.attemptKey} quiz={result.data} />
    </main>
  );
}
