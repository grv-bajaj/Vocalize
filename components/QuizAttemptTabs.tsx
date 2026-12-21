"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Printer,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import {
  regenerateMindMap,
  regenerateRevisionNotes,
  type MindMapSnapshot,
  type QuizAttemptReview,
  type RevisionNotesSnapshot,
} from "@/lib/actions/quiz.actions";
import type { MindMapResult } from "@/lib/quiz/materials";

interface QuizAttemptTabsProps {
  attempt: QuizAttemptReview;
  initialNotes: RevisionNotesSnapshot | null;
  initialMindMap: MindMapSnapshot | null;
}

function formatDuration(startedAt: string, submittedAt: string) {
  const seconds = Math.max(
    0,
    Math.floor(
      (new Date(submittedAt).getTime() - new Date(startedAt).getTime()) /
        1000,
    ),
  );
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

function renderInlineMarkdown(text: string, keyPrefix: number): ReactNode[] {
  const parts = text.split(/(\*\*.+?\*\*|~~.+?~~|`[^`]+`|\*[^*]+\*)/g);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("~~") && part.endsWith("~~")) {
      return <del key={key}>{part.slice(2, -2)}</del>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function renderMarkdown(markdown: string) {
  return markdown.split("\n").map((line, index) => {
    if (line.startsWith("# ")) {
      return <h2 key={index}>{renderInlineMarkdown(line.slice(2), index)}</h2>;
    }
    if (line.startsWith("## ")) {
      return <h3 key={index}>{renderInlineMarkdown(line.slice(3), index)}</h3>;
    }
    if (line.startsWith("### ")) {
      return <h4 key={index}>{renderInlineMarkdown(line.slice(4), index)}</h4>;
    }
    if (line.startsWith("#### ")) {
      return <h5 key={index}>{renderInlineMarkdown(line.slice(5), index)}</h5>;
    }
    if (line.startsWith("- [ ] ")) {
      return (
        <label className="quiz-notes-checklist" key={index}>
          <input type="checkbox" />
          <span>{renderInlineMarkdown(line.slice(6), index)}</span>
        </label>
      );
    }
    if (line.startsWith("- ")) {
      return (
        <p className="quiz-notes-bullet" key={index}>
          <span>•</span>
          <span>{renderInlineMarkdown(line.slice(2), index)}</span>
        </p>
      );
    }
    if (!line.trim()) return <div className="quiz-notes-space" key={index} />;
    return <p key={index}>{renderInlineMarkdown(line, index)}</p>;
  });
}

export function QuizAttemptTabs({
  attempt,
  initialNotes,
  initialMindMap,
}: QuizAttemptTabsProps) {
  const [tab, setTab] = useState<"review" | "notes" | "mindmap">("review");
  const [notes, setNotes] = useState(initialNotes);
  const [mindMap, setMindMap] = useState(initialMindMap);
  const [expandedBranches, setExpandedBranches] = useState(
    () =>
      new Set(
        initialMindMap?.structure.branches
          .filter((branch) => branch.status === "weak")
          .map((branch) => branch.label) ?? [],
      ),
  );
  const [busy, setBusy] = useState(false);

  const regenerateNotes = async () => {
    setBusy(true);
    const result = await regenerateRevisionNotes(attempt.attemptId);
    setBusy(false);
    if (result.ok) setNotes(result.data);
  };

  const regenerateMap = async () => {
    setBusy(true);
    const result = await regenerateMindMap(attempt.attemptId);
    setBusy(false);
    if (result.ok) {
      setMindMap(result.data);
      setExpandedBranches(
        new Set(
          result.data.structure.branches
            .filter((branch) => branch.status === "weak")
            .map((branch) => branch.label),
        ),
      );
    }
  };

  const toggleBranch = (label: string) => {
    setExpandedBranches((current) => {
      const next = new Set(current);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <>
      <header className="quiz-result-heading">
        <div>
          <p className="page-heading-eyebrow">{attempt.subject}</p>
          <h1>{attempt.topicTitle}</h1>
          <p>Quiz result</p>
        </div>
        <Link href="/quiz" className="quiz-retry-button">
          <RotateCcw size={16} />
          Try another quiz
        </Link>
      </header>

      <section className="quiz-score-grid">
        <article className="quiz-score-card">
          <span>Score</span>
          <strong>{attempt.score}/{attempt.totalQuestions}</strong>
        </article>
        <article className="quiz-score-card">
          <span>Percentage</span>
          <strong>{attempt.percentage}%</strong>
        </article>
        <article className="quiz-score-card">
          <span>Time taken</span>
          <strong className="quiz-time">
            <Clock3 size={18} />
            {formatDuration(attempt.startedAt, attempt.submittedAt)}
          </strong>
        </article>
      </section>

      <nav className="quiz-result-tabs" aria-label="Quiz result sections">
        <button type="button" className={tab === "review" ? "active" : ""} onClick={() => setTab("review")}>
          Review
        </button>
        <button type="button" className={tab === "notes" ? "active" : ""} onClick={() => setTab("notes")}>
          Revision Notes
        </button>
        <button type="button" className={tab === "mindmap" ? "active" : ""} onClick={() => setTab("mindmap")}>
          Mind Map
        </button>
      </nav>

      {tab === "review" && (
        <section className="quiz-review">
          <h2>Answer review</h2>
          <div className="quiz-review-list">
            {attempt.answers.map((answer, index) => (
              <article
                key={answer.questionId}
                className={answer.isCorrect ? "quiz-review-item correct" : "quiz-review-item incorrect"}
              >
                <div className="quiz-review-status">
                  {answer.isCorrect ? <Check size={18} /> : <X size={18} />}
                </div>
                <div className="quiz-review-content">
                  <div className="quiz-review-meta">
                    <span>Question {index + 1}</span>
                    <span>{answer.subtopic}</span>
                  </div>
                  <h3>{answer.questionText}</h3>
                  <p>
                    <strong>Your answer:</strong>{" "}
                    {answer.chosenOptionText
                      ? `${answer.chosenOptionLabel}. ${answer.chosenOptionText}`
                      : "Skipped"}
                  </p>
                  <p>
                    <strong>Correct answer:</strong>{" "}
                    {answer.correctOptionLabel}. {answer.correctOptionText}
                  </p>
                  <p className="quiz-explanation">
                    <strong>Why:</strong> {answer.explanation}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "notes" && (
        <section className="quiz-material-panel">
          <div className="quiz-material-actions">
            <button type="button" className="quiz-retry-button" onClick={() => window.print()}>
              <Printer size={16} />
              Print / Save PDF
            </button>
            <button type="button" className="quiz-retry-button" onClick={regenerateNotes} disabled={busy}>
              <RefreshCw size={16} />
              {busy ? "Regenerating..." : "Regenerate"}
            </button>
          </div>
          <article className="quiz-notes-content">
            {notes ? renderMarkdown(notes.contentMd) : <p>Preparing revision notes...</p>}
          </article>
        </section>
      )}

      {tab === "mindmap" && mindMap && (
        <section className="quiz-material-panel">
          <div className="quiz-material-actions">
            <button type="button" className="quiz-retry-button" onClick={regenerateMap} disabled={busy}>
              <RefreshCw size={16} />
              {busy ? "Regenerating..." : "Regenerate"}
            </button>
          </div>
          <MindMapView
            structure={mindMap.structure}
            expandedBranches={expandedBranches}
            toggleBranch={toggleBranch}
          />
        </section>
      )}

      {tab === "mindmap" && !mindMap && (
        <section className="quiz-empty">
          <p>Preparing mind map...</p>
        </section>
      )}
    </>
  );
}

function MindMapView({
  structure,
  expandedBranches,
  toggleBranch,
}: {
  structure: MindMapResult;
  expandedBranches: Set<string>;
  toggleBranch: (label: string) => void;
}) {
  return (
    <div className="quiz-mind-map">
      <div className="quiz-mind-root">{structure.root}</div>
      <div className="quiz-mind-branches">
        {structure.branches.map((branch) => {
          const expanded = expandedBranches.has(branch.label);
          const accuracy = Math.round((branch.correct / branch.total) * 100);
          return (
            <article className={`quiz-mind-branch ${branch.status}`} key={branch.label}>
              <button
                type="button"
                className="quiz-mind-branch-heading"
                onClick={() => toggleBranch(branch.label)}
                aria-expanded={expanded}
              >
                <span>
                  {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  {branch.label}
                </span>
                <span>{branch.correct}/{branch.total} · {accuracy}%</span>
              </button>
              {expanded && (
                <ul>
                  {branch.leaves.map((leaf, index) => (
                    <li key={`${branch.label}-${index}`}>
                      {leaf.isCorrect
                        ? <Check size={14} className="mind-leaf-correct" />
                        : <X size={14} className="mind-leaf-wrong" />}
                      <span>{leaf.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
