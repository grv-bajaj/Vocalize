import { getQuizTopics } from "@/lib/actions/quiz.actions";
import { QuizTopicList } from "@/components/QuizTopicList";
import { ClipboardCheck } from "lucide-react";

export default async function QuizPage() {
  const result = await getQuizTopics();

  return (
    <main>
      <section className="quiz-page-heading">
        <div className="page-heading-icon">
          <ClipboardCheck size={20} />
        </div>
        <div>
          <p className="page-heading-eyebrow">Knowledge check</p>
          <h1>Quiz Library</h1>
        </div>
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
