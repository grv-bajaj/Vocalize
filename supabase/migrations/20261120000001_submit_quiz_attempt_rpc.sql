create or replace function public.submit_quiz_attempt(
  p_user_id text,
  p_topic_id uuid,
  p_started_at timestamptz,
  p_answers jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_topic record;
  v_answer_count integer;
  v_unique_question_count integer;
  v_invalid_question_count integer;
  v_invalid_option_count integer;
  v_score integer;
  v_percentage numeric(5,2);
  v_attempt_id uuid;
begin
  if p_user_id is null or btrim(p_user_id) = '' then
    raise exception 'A Clerk user id is required';
  end if;

  if jsonb_typeof(p_answers) <> 'array' then
    raise exception 'Answers must be a JSON array';
  end if;

  select id, question_count, is_active
  into v_topic
  from public.quiz_topics
  where id = p_topic_id;

  if v_topic.id is null or v_topic.is_active <> true then
    raise exception 'Topic is unavailable';
  end if;

  v_answer_count := jsonb_array_length(p_answers);
  if v_answer_count <> v_topic.question_count then
    raise exception 'Exactly % answers are required', v_topic.question_count;
  end if;

  select count(distinct value ->> 'questionId')
  into v_unique_question_count
  from jsonb_array_elements(p_answers);

  if v_unique_question_count <> v_answer_count then
    raise exception 'Each question may only be answered once';
  end if;

  select count(*)
  into v_invalid_question_count
  from jsonb_array_elements(p_answers) answer
  where not exists (
    select 1
    from public.quiz_questions question
    where question.id = nullif(answer.value ->> 'questionId', '')::uuid
      and question.topic_id = p_topic_id
      and question.is_active = true
  );

  if v_invalid_question_count > 0 then
    raise exception 'One or more questions do not belong to this topic';
  end if;

  select count(*)
  into v_invalid_option_count
  from jsonb_array_elements(p_answers) answer
  where nullif(answer.value ->> 'selectedOptionId', '') is not null
    and not exists (
      select 1
      from public.quiz_options option_row
      join public.quiz_questions question
        on question.id = option_row.question_id
      where option_row.id = nullif(answer.value ->> 'selectedOptionId', '')::uuid
        and question.id = nullif(answer.value ->> 'questionId', '')::uuid
        and question.topic_id = p_topic_id
        and question.is_active = true
    );

  if v_invalid_option_count > 0 then
    raise exception 'One or more selected options do not belong to their question';
  end if;

  select count(*)
  into v_score
  from jsonb_array_elements(p_answers) answer
  join public.quiz_options option_row
    on option_row.id = nullif(answer.value ->> 'selectedOptionId', '')::uuid
  join public.quiz_questions question
    on question.id = option_row.question_id
   and question.id = nullif(answer.value ->> 'questionId', '')::uuid
  where option_row.is_correct = true;

  v_percentage := round((v_score::numeric / v_topic.question_count::numeric) * 100, 2);

  insert into public.quiz_attempts (
    user_id,
    topic_id,
    total_questions,
    score,
    percentage,
    started_at,
    submitted_at
  )
  values (
    p_user_id,
    p_topic_id,
    v_topic.question_count,
    v_score,
    v_percentage,
    p_started_at,
    now()
  )
  returning id into v_attempt_id;

  insert into public.quiz_attempt_answers (
    attempt_id,
    question_id,
    selected_option_id,
    is_correct
  )
  select
    v_attempt_id,
    nullif(answer.value ->> 'questionId', '')::uuid,
    nullif(answer.value ->> 'selectedOptionId', '')::uuid,
    coalesce(option_row.is_correct, false)
  from jsonb_array_elements(p_answers) answer
  left join public.quiz_options option_row
    on option_row.id = nullif(answer.value ->> 'selectedOptionId', '')::uuid;

  return v_attempt_id;
end;
$$;

revoke execute on function public.submit_quiz_attempt(text, uuid, timestamptz, jsonb)
  from public, anon, authenticated;
grant execute on function public.submit_quiz_attempt(text, uuid, timestamptz, jsonb)
  to service_role;
