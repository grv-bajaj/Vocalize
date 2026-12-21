import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvFile(path.join(root, ".env.local"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add SUPABASE_SERVICE_ROLE_KEY to .env.local for seeding.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function topicFromSource(source, filename) {
  if (
    !source ||
    typeof source.subject !== "string" ||
    typeof source.topic !== "string" ||
    typeof source.description !== "string" ||
    !Array.isArray(source.questions)
  ) {
    throw new Error(`${filename} must define subject, topic, description, and questions.`);
  }

  return {
    subject: source.subject,
    title: source.topic,
    description: source.description,
    questions: source.questions.map((question) => ({
      subtopic: question.subtopic,
      question: question.question,
      options: ["A", "B", "C", "D"].reduce((result, label) => {
        result[label] = question.options?.[label];
        return result;
      }, {}),
      correct: question.correct,
      difficulty: question.difficulty,
      explanation: question.explanation,
    })),
  };
}

const quizDataDir = path.join(root, "scripts", "quiz-data");
const topicSources = fs
  .readdirSync(quizDataDir)
  .filter((filename) => filename.endsWith(".json"))
  .sort()
  .map((filename) => ({
    filename,
    source: JSON.parse(
      fs.readFileSync(path.join(quizDataDir, filename), "utf8"),
    ),
  }));
const topics = topicSources.map(({ filename, source }) =>
  topicFromSource(source, filename),
);

async function validateAndUpsertTopic(topic) {
  if (topic.questions.length < 35) {
    throw new Error(
      `${topic.title} has ${topic.questions.length} questions; at least 35 are required.`,
    );
  }

  const subtopics = new Set(topic.questions.map((question) => question.subtopic));
  if (subtopics.size < 3) {
    throw new Error(`${topic.title} must contain at least 3 distinct subtopics.`);
  }

  const questionTexts = new Set();
  for (const question of topic.questions) {
    const labels = ["A", "B", "C", "D"];
    if (questionTexts.has(question.question)) {
      throw new Error(`${topic.title} has a duplicate question: "${question.question}".`);
    }
    questionTexts.add(question.question);

    if (
      !labels.every(
        (label) =>
          typeof question.options[label] === "string" &&
          question.options[label].trim().length > 0,
      )
    ) {
      throw new Error(`Question "${question.question}" must have all A-D options.`);
    }
    if (!labels.includes(question.correct)) {
      throw new Error(`Question "${question.question}" has an invalid correct label.`);
    }
    if (!["easy", "medium", "hard"].includes(question.difficulty)) {
      throw new Error(`Question "${question.question}" has an invalid difficulty.`);
    }
    if (
      typeof question.subtopic !== "string" ||
      !question.subtopic.trim() ||
      typeof question.explanation !== "string" ||
      !question.explanation.trim()
    ) {
      throw new Error(
        `Question "${question.question}" must have a subtopic and explanation.`,
      );
    }
  }

  const { data: topicRow, error: topicError } = await supabase
    .from("quiz_topics")
    .upsert(
      {
        subject: topic.subject,
        title: topic.title,
        description: topic.description,
        question_count: topic.questions.length,
        is_active: true,
      },
      { onConflict: "subject,title" },
    )
    .select("id")
    .single();

  if (topicError) throw topicError;

  const topicId = topicRow.id;
  const questionPayloads = topic.questions.map((question) => ({
    topic_id: topicId,
    question_text: question.question,
    subtopic: question.subtopic,
    explanation: question.explanation,
    difficulty: question.difficulty,
    is_active: true,
  }));
  const { data: storedQuestions, error: questionError } = await supabase
    .from("quiz_questions")
    .upsert(questionPayloads, { onConflict: "topic_id,question_text" })
    .select("id,question_text");

  if (questionError) throw questionError;

  const questionIdsByText = new Map(
    storedQuestions.map((question) => [question.question_text, question.id]),
  );
  const optionRows = topic.questions.flatMap((question) => {
    const questionId = questionIdsByText.get(question.question);
    if (!questionId) {
      throw new Error(`Could not resolve question ID for "${question.question}".`);
    }

    return ["A", "B", "C", "D"].map((label) => ({
      question_id: questionId,
      label,
      option_text: question.options[label],
      is_correct: label === question.correct,
    }));
  });
  const { error: optionsError } = await supabase
    .from("quiz_options")
    .upsert(optionRows, { onConflict: "question_id,label" });

  if (optionsError) throw optionsError;

  const { data: storedOptions, error: validationError } = await supabase
    .from("quiz_options")
    .select("question_id,is_correct")
    .in("question_id", [...questionIdsByText.values()]);

  if (validationError) throw validationError;

  const correctOptionCounts = new Map();
  for (const option of storedOptions) {
    if (option.is_correct) {
      correctOptionCounts.set(
        option.question_id,
        (correctOptionCounts.get(option.question_id) ?? 0) + 1,
      );
    }
  }

  for (const question of topic.questions) {
    const questionId = questionIdsByText.get(question.question);
    const correctCount = correctOptionCounts.get(questionId) ?? 0;
    if (correctCount !== 1) {
      throw new Error(
        `Question "${question.question}" has ${correctCount} correct options after seeding.`,
      );
    }
  }

  const { count: activeCount, error: countError } = await supabase
    .from("quiz_questions")
    .select("id", { count: "exact", head: true })
    .eq("topic_id", topicId)
    .eq("is_active", true);

  if (countError) throw countError;
  if (!activeCount || activeCount < 35) {
    throw new Error(`${topic.title} must have at least 35 active questions.`);
  }

  const { data: activeQuestions, error: subtopicError } = await supabase
    .from("quiz_questions")
    .select("subtopic")
    .eq("topic_id", topicId)
    .eq("is_active", true);

  if (subtopicError) throw subtopicError;
  const distinctSubtopics = new Set(
    activeQuestions.map((question) => question.subtopic),
  );

  if (distinctSubtopics.size < 3) {
    throw new Error(`${topic.title} must have at least 3 distinct subtopics.`);
  }

  return { activeCount };
}

async function main() {
  if (topics.length < 4) {
    throw new Error("At least 4 quiz topics are required.");
  }

  for (const topic of topics) {
    const result = await validateAndUpsertTopic(topic);
    console.log(
      `Seeded ${topic.title}: ${result.activeCount} active questions.`,
    );
  }

  console.log("Quiz seed completed successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
