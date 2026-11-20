export default function QuizLoading() {
  return (
    <main>
      <div className="quiz-loading-heading">
        <span />
        <span />
      </div>
      <div className="quiz-topic-grid">
        {[1, 2, 3, 4].map((item) => (
          <div className="quiz-topic-card quiz-skeleton" key={item}>
            <span />
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    </main>
  );
}
