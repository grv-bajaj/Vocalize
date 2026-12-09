"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Search } from "lucide-react";
import type { QuizTopic } from "@/lib/actions/quiz.actions";
import { QUIZ_DURATION_SECONDS } from "@/lib/quiz/timer";

interface QuizTopicListProps {
  topics: QuizTopic[];
}

export function QuizTopicList({ topics }: QuizTopicListProps) {
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("all");

  const subjects = useMemo(
    () => ["all", ...Array.from(new Set(topics.map((topic) => topic.subject))).sort()],
    [topics],
  );

  const visibleTopics = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return topics.filter((topic) => {
      const matchesSubject =
        subject === "all" || topic.subject === subject;
      const matchesSearch =
        !normalizedSearch ||
        topic.title.toLowerCase().includes(normalizedSearch) ||
        topic.description?.toLowerCase().includes(normalizedSearch);

      return matchesSubject && matchesSearch;
    });
  }, [topics, search, subject]);

  return (
    <>
      <div className="quiz-toolbar">
        <label className="quiz-search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search quiz topics</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search topics..."
          />
        </label>

        <label className="quiz-filter">
          <span className="sr-only">Filter by subject</span>
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          >
            {subjects.map((subjectName) => (
              <option key={subjectName} value={subjectName}>
                {subjectName === "all" ? "All subjects" : subjectName}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleTopics.length === 0 ? (
        <div className="quiz-empty" role="status">
          <BookOpen size={30} />
          <h2>No quizzes found</h2>
          <p>Try a different subject or search term.</p>
        </div>
      ) : (
        <div className="quiz-topic-grid">
          {visibleTopics.map((topic) => (
            <article className="quiz-topic-card" key={topic.id}>
              <div className="quiz-topic-icon">
                <BookOpen size={22} />
              </div>
              <span className="quiz-topic-subject">{topic.subject}</span>
              <h2>{topic.title}</h2>
              <p>{topic.description || "Test your knowledge on this topic."}</p>
              <div className="quiz-topic-footer">
                <div className="quiz-topic-info">
                  <span>{topic.question_count} questions</span>
                  <span>
                    <Clock size={15} aria-hidden="true" />
                    {QUIZ_DURATION_SECONDS / 60} min
                  </span>
                </div>
                <Link
                  href={`/quiz/${topic.id}`}
                  className="btn-primary quiz-start-link"
                  prefetch={false}
                >
                  Start quiz
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
