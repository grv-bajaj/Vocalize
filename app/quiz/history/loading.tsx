export default function QuizHistoryLoading() {
  return (
    <main>
      <div className="quiz-loading-heading">
        <span />
        <span />
      </div>
      <div className="quiz-progress-grid">
        {[1, 2].map((item) => (
          <div className="quiz-progress-card quiz-skeleton" key={item}>
            <span />
            <span />
          </div>
        ))}
      </div>
    </main>
  );
}
