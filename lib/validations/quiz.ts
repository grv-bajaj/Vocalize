import { z } from "zod";

export const startQuizSchema = z.object({
  topicId: z.string().uuid(),
});

export const quizAnswerSchema = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid().nullable(),
});

export const submitQuizSchema = z.object({
  topicId: z.string().uuid(),
  startedAt: z.iso.datetime({ offset: true }),
  answers: z.array(quizAnswerSchema).min(1),
});

export const attemptGenerationSchema = z.object({
  attemptId: z.string().uuid(),
});

export const mindMapLeafSchema = z.object({
  text: z.string().min(1).max(160),
  isCorrect: z.boolean(),
});

export const mindMapBranchSchema = z.object({
  label: z.string().min(1).max(120),
  correct: z.number().int().min(0),
  total: z.number().int().min(1),
  status: z.enum(["strong", "partial", "weak"]),
  leaves: z.array(mindMapLeafSchema),
});

export const mindMapSchema = z.object({
  root: z.string().min(1).max(160),
  branches: z.array(mindMapBranchSchema),
});
