"use server";

import * as Sentry from "@sentry/nextjs";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase";
import {
  startQuizSchema,
  submitQuizSchema,
  attemptGenerationSchema,
  mindMapSchema,
} from "@/lib/validations/quiz";
import {
  buildMindMap,
  buildRevisionNotes,
  type MindMapResult,
} from "@/lib/quiz/materials";

export type QuizActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface QuizTopic {
  id: string;
  subject: string;
  title: string;
  description: string | null;
  question_count: number;
  is_active: boolean;
}

export interface QuizOptionPublic {
  id: string;
  label: "A" | "B" | "C" | "D";
  optionText: string;
}

export interface QuizQuestionPublic {
  id: string;
  subtopic: string;
  text: string;
  options: QuizOptionPublic[];
}

export interface QuizStarted {
  attemptKey: string;
  topicId: string;
  topicTitle: string;
  subject: string;
  startedAt: string;
  questionCount: number;
  questions: QuizQuestionPublic[];
}

export interface QuizReviewAnswer {
  questionId: string;
  questionText: string;
  subtopic: string;
  chosenOptionId: string | null;
  chosenOptionText: string | null;
  chosenOptionLabel: "A" | "B" | "C" | "D" | null;
  correctOptionId: string;
  correctOptionText: string;
  correctOptionLabel: "A" | "B" | "C" | "D";
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttemptReview {
  attemptId: string;
  topicId: string;
  topicTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  startedAt: string;
  submittedAt: string;
  answers: QuizReviewAnswer[];
}

export interface QuizHistoryAttempt {
  id: string;
  topicId: string;
  topicTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  startedAt: string;
  submittedAt: string;
}

export interface QuizProgressPoint {
  attemptId: string;
  submittedAt: string;
  percentage: number;
  score: number;
  totalQuestions: number;
}

export interface QuizTopicProgress {
  topicId: string;
  topicTitle: string;
  subject: string;
  attemptsCount: number;
  best: number;
  average: number;
  latest: number;
  improvement: number;
  attempts: QuizProgressPoint[];
}

function captureAndReturn<T>(error: unknown): QuizActionResult<T> {
  Sentry.captureException(error);
  const message =
    error instanceof Error
      ? error.message
      : "An unexpected quiz error occurred.";
  return {
    ok: false,
    error: message,
  };
}

async function getUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId ?? null;
}

function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

function getTopicRelation(value: unknown) {
  if (Array.isArray(value)) {
    const first = value[0];
    if (
      first &&
      typeof first === "object" &&
      "title" in first &&
      "subject" in first
    ) {
      return {
        title: String(first.title),
        subject: String(first.subject),
      };
    }
  }

  if (
    value &&
    typeof value === "object" &&
    "title" in value &&
    "subject" in value
  ) {
    return {
      title: String(value.title),
      subject: String(value.subject),
    };
  }

  return null;
}

export async function getQuizTopics(): Promise<
  QuizActionResult<QuizTopic[]>
> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view quizzes." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data, error } = await supabase
      .from("quiz_topics")
      .select("id,subject,title,description,question_count,is_active")
      .eq("is_active", true)
      .order("subject")
      .order("title");

    if (error) throw error;

    return { ok: true, data: data as QuizTopic[] };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function startQuiz(
  input: unknown,
): Promise<QuizActionResult<QuizStarted>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to start a quiz." };
    }

    const parsed = startQuizSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid quiz topic." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data: topic, error: topicError } = await supabase
      .from("quiz_topics")
      .select("id,subject,title,question_count,is_active")
      .eq("id", parsed.data.topicId)
      .eq("is_active", true)
      .single();

    if (topicError || !topic) {
      return { ok: false, error: "This quiz topic is unavailable." };
    }

    const { data: questionRows, error: questionsError } = await supabase
      .from("quiz_questions")
      .select("id,question_text,subtopic")
      .eq("topic_id", topic.id)
      .eq("is_active", true);

    if (questionsError) throw questionsError;
    if (!questionRows || questionRows.length < topic.question_count) {
      return {
        ok: false,
        error: "This quiz does not have enough questions yet.",
      };
    }

    const selectedQuestions = shuffle(questionRows).slice(
      0,
      topic.question_count,
    );
    const questionIds = selectedQuestions.map((question) => question.id);

    const { data: optionRows, error: optionsError } = await supabase
      .from("quiz_options")
      .select("id,question_id,label,option_text")
      .in("question_id", questionIds);

    if (optionsError) throw optionsError;

    const optionsByQuestion = new Map<
      string,
      QuizOptionPublic[]
    >();

    for (const option of optionRows ?? []) {
      const publicOption: QuizOptionPublic = {
        id: option.id,
        label: option.label as QuizOptionPublic["label"],
        optionText: option.option_text,
      };
      const existing = optionsByQuestion.get(option.question_id) ?? [];
      optionsByQuestion.set(option.question_id, [...existing, publicOption]);
    }

    const questions: QuizQuestionPublic[] = selectedQuestions.map(
      (question) => ({
        id: question.id,
        subtopic: question.subtopic,
        text: question.question_text,
        options: shuffle(optionsByQuestion.get(question.id) ?? []),
      }),
    );

    return {
      ok: true,
      data: {
        attemptKey: crypto.randomUUID(),
        topicId: topic.id,
        topicTitle: topic.title,
        subject: topic.subject,
        startedAt: new Date().toISOString(),
        questionCount: topic.question_count,
        questions,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function submitQuiz(
  input: unknown,
): Promise<QuizActionResult<{ attemptId: string }>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to submit a quiz." };
    }

    const parsed = submitQuizSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check your answers and submit again.",
      };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data, error } = await supabase.rpc("submit_quiz_attempt", {
      p_user_id: userId,
      p_topic_id: parsed.data.topicId,
      p_started_at: parsed.data.startedAt,
      p_answers: parsed.data.answers.map((answer) => ({
        questionId: answer.questionId,
        selectedOptionId: answer.selectedOptionId,
      })),
    });

    if (error) throw error;

    return { ok: true, data: { attemptId: data as string } };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function getAttemptResult(
  attemptId: unknown,
): Promise<QuizActionResult<QuizAttemptReview>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view quiz results." };
    }

    const parsedAttemptId =
      typeof attemptId === "string"
        ? attemptId
        : null;
    if (!parsedAttemptId) {
      return { ok: false, error: "Invalid quiz attempt." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data: attempt, error: attemptError } = await supabase
      .from("quiz_attempts")
      .select(
        "id,user_id,topic_id,total_questions,score,percentage,started_at,submitted_at,quiz_topics(title,subject)",
      )
      .eq("id", parsedAttemptId)
      .single();

    if (attemptError || !attempt) {
      return { ok: false, error: "Quiz attempt was not found." };
    }
    if (attempt.user_id !== userId) {
      return { ok: false, error: "You can only view your own quiz attempts." };
    }

    const { data: answerRows, error: answersError } = await supabase
      .from("quiz_attempt_answers")
      .select("question_id,selected_option_id,is_correct")
      .eq("attempt_id", attempt.id);

    if (answersError) throw answersError;

    const questionIds = (answerRows ?? []).map((answer) => answer.question_id);
    const optionIds = (answerRows ?? [])
      .map((answer) => answer.selected_option_id)
      .filter((id): id is string => Boolean(id));

    const { data: questionRows, error: questionsError } = await supabase
      .from("quiz_questions")
      .select("id,question_text,subtopic,explanation")
      .in("id", questionIds);

    if (questionsError) throw questionsError;

    const selectedOptions: Array<{
      id: string;
      question_id: string;
      label: "A" | "B" | "C" | "D";
      option_text: string;
      is_correct: boolean;
    }> = [];

    if (optionIds.length > 0) {
      const { data, error } = await supabase
        .from("quiz_options")
        .select("id,question_id,label,option_text,is_correct")
        .in("id", optionIds);

      if (error) throw error;
      selectedOptions.push(...(data ?? []));
    }

    const { data: correctOptions, error: correctOptionsError } =
      await supabase
        .from("quiz_options")
        .select("id,question_id,label,option_text,is_correct")
        .in("question_id", questionIds)
        .eq("is_correct", true);

    if (correctOptionsError) throw correctOptionsError;

    const selectedAndCorrectOptions = [
      ...selectedOptions,
      ...(correctOptions ?? []),
    ];

    const questionMap = new Map(
      (questionRows ?? []).map((question) => [question.id, question]),
    );
    const optionMap = new Map(
      (selectedAndCorrectOptions ?? []).map((option) => [option.id, option]),
    );
    const correctOptionMap = new Map(
      (selectedAndCorrectOptions ?? [])
        .filter((option) => option.is_correct)
        .map((option) => [option.question_id, option]),
    );

    const answers: QuizReviewAnswer[] = (answerRows ?? []).map((answer) => {
      const question = questionMap.get(answer.question_id);
      const chosenOption = answer.selected_option_id
        ? optionMap.get(answer.selected_option_id)
        : null;
      const correctOption = correctOptionMap.get(answer.question_id);

      if (!question || !correctOption) {
        throw new Error("Quiz review data is incomplete.");
      }

      return {
        questionId: answer.question_id,
        questionText: question.question_text,
        subtopic: question.subtopic,
        chosenOptionId: answer.selected_option_id,
        chosenOptionText: chosenOption?.option_text ?? null,
        chosenOptionLabel:
          (chosenOption?.label as QuizReviewAnswer["chosenOptionLabel"]) ?? null,
        correctOptionId: correctOption.id,
        correctOptionText: correctOption.option_text,
        correctOptionLabel:
          correctOption.label as QuizReviewAnswer["correctOptionLabel"],
        isCorrect: answer.is_correct,
        explanation: question.explanation,
      };
    });

    const topic = getTopicRelation(attempt.quiz_topics);

    return {
      ok: true,
      data: {
        attemptId: attempt.id,
        topicId: attempt.topic_id,
        topicTitle: topic?.title ?? "Quiz",
        subject: topic?.subject ?? "",
        score: attempt.score,
        totalQuestions: attempt.total_questions,
        percentage: Number(attempt.percentage),
        startedAt: attempt.started_at,
        submittedAt: attempt.submitted_at,
        answers,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function getAttemptHistory(
  topicId?: string,
): Promise<QuizActionResult<QuizHistoryAttempt[]>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view quiz history." };
    }

    const supabase = createSupabaseServiceRoleClient();
    let query = supabase
      .from("quiz_attempts")
      .select(
        "id,topic_id,score,total_questions,percentage,started_at,submitted_at,quiz_topics(title,subject)",
      )
      .eq("user_id", userId)
      .order("submitted_at", { ascending: false });

    if (topicId) {
      query = query.eq("topic_id", topicId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const history = (data ?? []).map((attempt) => {
      const topic = getTopicRelation(attempt.quiz_topics);

      return {
        id: attempt.id,
        topicId: attempt.topic_id,
        topicTitle: topic?.title ?? "Quiz",
        subject: topic?.subject ?? "",
        score: attempt.score,
        totalQuestions: attempt.total_questions,
        percentage: Number(attempt.percentage),
        startedAt: attempt.started_at,
        submittedAt: attempt.submitted_at,
      };
    });

    return { ok: true, data: history };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function getProgress(): Promise<
  QuizActionResult<QuizTopicProgress[]>
> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view progress." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select(
        "id,topic_id,score,total_questions,percentage,submitted_at,quiz_topics(title,subject)",
      )
      .eq("user_id", userId)
      .order("submitted_at", { ascending: true });

    if (error) throw error;

    const grouped = new Map<
      string,
      {
        topicId: string;
        topicTitle: string;
        subject: string;
        attempts: QuizProgressPoint[];
      }
    >();

    for (const attempt of data ?? []) {
      const topic = getTopicRelation(attempt.quiz_topics);
      const existing = grouped.get(attempt.topic_id) ?? {
        topicId: attempt.topic_id,
        topicTitle: topic?.title ?? "Quiz",
        subject: topic?.subject ?? "",
        attempts: [] as QuizProgressPoint[],
      };

      existing.attempts.push({
        attemptId: attempt.id,
        submittedAt: attempt.submitted_at,
        percentage: Number(attempt.percentage),
        score: attempt.score,
        totalQuestions: attempt.total_questions,
      });
      grouped.set(attempt.topic_id, existing);
    }

    const progress = Array.from(grouped.values()).map((group) => {
      const percentages = group.attempts.map(
        (attempt) => attempt.percentage,
      );
      const latest = percentages.at(-1) ?? 0;
      const previous = percentages.at(-2);
      const average =
        percentages.reduce((sum, percentage) => sum + percentage, 0) /
        Math.max(percentages.length, 1);

      return {
        ...group,
        attemptsCount: percentages.length,
        best: Math.max(...percentages),
        average: Math.round(average * 10) / 10,
        latest,
        improvement:
          previous === undefined
            ? 0
            : Math.round((latest - previous) * 10) / 10,
      };
    });

    return { ok: true, data: progress };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export interface RevisionNotesSnapshot {
  contentMd: string;
  generatedAt: string;
}

export interface MindMapSnapshot {
  structure: MindMapResult;
  generatedAt: string;
}

async function requireOwnedAttempt(attemptId: string) {
  const result = await getAttemptResult(attemptId);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result.data;
}

export async function getRevisionNotes(
  attemptId: unknown,
): Promise<QuizActionResult<RevisionNotesSnapshot>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view revision notes." };
    }

    const parsed = attemptGenerationSchema.safeParse({ attemptId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid quiz attempt." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data: stored, error: storedError } = await supabase
      .from("revision_notes")
      .select("content_md,generated_at")
      .eq("attempt_id", parsed.data.attemptId)
      .eq("user_id", userId)
      .maybeSingle();

    if (storedError) throw storedError;
    if (stored) {
      return {
        ok: true,
        data: {
          contentMd: stored.content_md,
          generatedAt: stored.generated_at,
        },
      };
    }

    const attempt = await requireOwnedAttempt(parsed.data.attemptId);
    const contentMd = buildRevisionNotes(attempt);

    const { data: saved, error: saveError } = await supabase
      .from("revision_notes")
      .insert({
        user_id: userId,
        attempt_id: attempt.attemptId,
        topic_id: attempt.topicId,
        content_md: contentMd,
      })
      .select("content_md,generated_at")
      .single();

    if (saveError) throw saveError;

    return {
      ok: true,
      data: {
        contentMd: saved.content_md,
        generatedAt: saved.generated_at,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function regenerateRevisionNotes(
  attemptId: unknown,
): Promise<QuizActionResult<RevisionNotesSnapshot>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to regenerate revision notes." };
    }

    const parsed = attemptGenerationSchema.safeParse({ attemptId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid quiz attempt." };
    }

    const attempt = await requireOwnedAttempt(parsed.data.attemptId);
    const contentMd = buildRevisionNotes(attempt);
    const supabase = createSupabaseServiceRoleClient();

    const { data: saved, error: saveError } = await supabase
      .from("revision_notes")
      .upsert(
        {
          user_id: userId,
          attempt_id: attempt.attemptId,
          topic_id: attempt.topicId,
          content_md: contentMd,
          generated_at: new Date().toISOString(),
        },
        { onConflict: "attempt_id" },
      )
      .select("content_md,generated_at")
      .single();

    if (saveError) throw saveError;

    return {
      ok: true,
      data: {
        contentMd: saved.content_md,
        generatedAt: saved.generated_at,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function getMindMap(
  attemptId: unknown,
): Promise<QuizActionResult<MindMapSnapshot>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to view the mind map." };
    }

    const parsed = attemptGenerationSchema.safeParse({ attemptId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid quiz attempt." };
    }

    const supabase = createSupabaseServiceRoleClient();
    const { data: stored, error: storedError } = await supabase
      .from("mind_maps")
      .select("structure,generated_at")
      .eq("attempt_id", parsed.data.attemptId)
      .eq("user_id", userId)
      .maybeSingle();

    if (storedError) throw storedError;
    if (stored) {
      const validated = mindMapSchema.safeParse(stored.structure);
      if (!validated.success) {
        throw new Error("Stored mind map data is invalid.");
      }
      return {
        ok: true,
        data: {
          structure: validated.data,
          generatedAt: stored.generated_at,
        },
      };
    }

    const attempt = await requireOwnedAttempt(parsed.data.attemptId);
    const structure = buildMindMap(attempt);
    const validated = mindMapSchema.parse(structure);

    const { data: saved, error: saveError } = await supabase
      .from("mind_maps")
      .insert({
        user_id: userId,
        attempt_id: attempt.attemptId,
        topic_id: attempt.topicId,
        structure: validated,
      })
      .select("structure,generated_at")
      .single();

    if (saveError) throw saveError;

    return {
      ok: true,
      data: {
        structure: saved.structure as MindMapResult,
        generatedAt: saved.generated_at,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}

export async function regenerateMindMap(
  attemptId: unknown,
): Promise<QuizActionResult<MindMapSnapshot>> {
  try {
    const userId = await getUserId();
    if (!userId) {
      return { ok: false, error: "Please sign in to regenerate the mind map." };
    }

    const parsed = attemptGenerationSchema.safeParse({ attemptId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid quiz attempt." };
    }

    const attempt = await requireOwnedAttempt(parsed.data.attemptId);
    const structure = mindMapSchema.parse(buildMindMap(attempt));
    const supabase = createSupabaseServiceRoleClient();

    const { data: saved, error: saveError } = await supabase
      .from("mind_maps")
      .upsert(
        {
          user_id: userId,
          attempt_id: attempt.attemptId,
          topic_id: attempt.topicId,
          structure,
          generated_at: new Date().toISOString(),
        },
        { onConflict: "attempt_id" },
      )
      .select("structure,generated_at")
      .single();

    if (saveError) throw saveError;

    return {
      ok: true,
      data: {
        structure: saved.structure as MindMapResult,
        generatedAt: saved.generated_at,
      },
    };
  } catch (error) {
    return captureAndReturn(error);
  }
}
