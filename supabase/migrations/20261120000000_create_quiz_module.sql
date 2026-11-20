create extension if not exists pgcrypto;

create table if not exists public.quiz_topics (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  title text not null,
  description text,
  question_count integer not null default 30 check (question_count > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (subject, title)
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.quiz_topics(id) on delete cascade,
  question_text text not null,
  subtopic text not null,
  explanation text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (topic_id, question_text)
);

create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  label char(1) not null check (label in ('A', 'B', 'C', 'D')),
  option_text text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now(),
  unique (question_id, label)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  topic_id uuid not null references public.quiz_topics(id),
  total_questions integer not null check (total_questions > 0),
  score integer not null check (score >= 0),
  percentage numeric(5,2) not null check (percentage >= 0 and percentage <= 100),
  started_at timestamptz not null,
  submitted_at timestamptz not null default now(),
  check (score <= total_questions)
);

create table if not exists public.quiz_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id),
  selected_option_id uuid references public.quiz_options(id),
  is_correct boolean not null,
  unique (attempt_id, question_id)
);

create table if not exists public.revision_notes (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  topic_id uuid not null references public.quiz_topics(id),
  content_md text not null,
  generated_at timestamptz not null default now(),
  unique (attempt_id)
);

create table if not exists public.mind_maps (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  topic_id uuid not null references public.quiz_topics(id),
  structure jsonb not null,
  generated_at timestamptz not null default now(),
  unique (attempt_id)
);

create index if not exists quiz_topics_active_subject_idx
  on public.quiz_topics (is_active, subject);
create index if not exists quiz_questions_topic_active_idx
  on public.quiz_questions (topic_id, is_active);
create index if not exists quiz_questions_topic_subtopic_idx
  on public.quiz_questions (topic_id, subtopic);
create index if not exists quiz_options_question_idx
  on public.quiz_options (question_id);
create index if not exists quiz_attempts_user_submitted_idx
  on public.quiz_attempts (user_id, submitted_at desc);
create index if not exists quiz_attempts_topic_submitted_idx
  on public.quiz_attempts (topic_id, submitted_at desc);
create index if not exists quiz_attempt_answers_attempt_idx
  on public.quiz_attempt_answers (attempt_id);
create index if not exists revision_notes_user_attempt_idx
  on public.revision_notes (user_id, attempt_id);
create index if not exists mind_maps_user_attempt_idx
  on public.mind_maps (user_id, attempt_id);

create or replace function public.validate_exactly_one_correct_option()
returns trigger
language plpgsql
as $$
declare
  target_question_id uuid;
  correct_count integer;
begin
  target_question_id := coalesce(new.question_id, old.question_id);

  select count(*)
  into correct_count
  from public.quiz_options
  where question_id = target_question_id
    and is_correct = true;

  if correct_count <> 1 then
    raise exception 'Question % must have exactly one correct option', target_question_id;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists quiz_options_exactly_one_correct_trigger on public.quiz_options;
create constraint trigger quiz_options_exactly_one_correct_trigger
  after insert or update or delete on public.quiz_options
  deferrable initially deferred
  for each row
  execute function public.validate_exactly_one_correct_option();

alter table public.quiz_topics enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.revision_notes enable row level security;
alter table public.mind_maps enable row level security;

create policy "Authenticated users can read active quiz topics"
  on public.quiz_topics
  for select
  to authenticated
  using (is_active = true);

create policy "Authenticated users can read active quiz questions"
  on public.quiz_questions
  for select
  to authenticated
  using (
    is_active = true
    and exists (
      select 1
      from public.quiz_topics topic
      where topic.id = quiz_questions.topic_id
        and topic.is_active = true
    )
  );

create policy "Authenticated users can read active quiz options"
  on public.quiz_options
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.quiz_questions question
      join public.quiz_topics topic on topic.id = question.topic_id
      where question.id = quiz_options.question_id
        and question.is_active = true
        and topic.is_active = true
    )
  );

revoke all on table public.quiz_options from anon, authenticated;
grant select (id, question_id, label, option_text)
  on table public.quiz_options to authenticated;

create policy "Users can read their own quiz attempts"
  on public.quiz_attempts
  for select
  to authenticated
  using (user_id = (auth.jwt() ->> 'sub'));

create policy "Users can read their own attempt answers"
  on public.quiz_attempt_answers
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.quiz_attempts attempt
      where attempt.id = quiz_attempt_answers.attempt_id
        and attempt.user_id = (auth.jwt() ->> 'sub')
    )
  );

create policy "Users can read their own revision notes"
  on public.revision_notes
  for select
  to authenticated
  using (user_id = (auth.jwt() ->> 'sub'));

create policy "Users can read their own mind maps"
  on public.mind_maps
  for select
  to authenticated
  using (user_id = (auth.jwt() ->> 'sub'));
