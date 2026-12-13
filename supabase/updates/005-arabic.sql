-- =====================================================================
-- UPDATE 005: ARABIC VERSION (platform upgrade part 4)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- 1. profiles.language ('en' or 'ar'): the student's choice follows them.
-- 2. Arabic columns (…_ar) next to every English text a student reads.
--    Empty means "no Arabic yet" and the site shows the English.
-- 3. Functions that return text also return the Arabic: knowledge-check
--    explanations, exercise titles and the verified certificate's course.
-- 4. Sign-up keeps the language the visitor was using.
-- New columns sit on tables that already have row level security, so the
-- same rules protect them (answer keys stay admin-only, model answers
-- stay hidden until the student has submitted).
-- =====================================================================

-- BEGIN ARABIC COLUMNS
-- The student's language ('en' or 'ar'), so the choice follows them
-- across devices. They may change it on their own profile only.
alter table public.profiles add column if not exists language text not null default 'en'
  check (language in ('en', 'ar'));

-- Arabic text next to every English text a student reads. Empty = no
-- Arabic yet: the site then shows the English.
alter table public.courses
  add column if not exists title_ar                text  not null default '' check (char_length(title_ar) <= 200),
  add column if not exists subtitle_ar             text  not null default '' check (char_length(subtitle_ar) <= 300),
  add column if not exists description_ar          text  not null default '' check (char_length(description_ar) <= 2000),
  add column if not exists long_description_ar     text  not null default '' check (char_length(long_description_ar) <= 10000),
  add column if not exists level_ar                text  not null default '' check (char_length(level_ar) <= 60),
  add column if not exists duration_ar             text  not null default '' check (char_length(duration_ar) <= 60),
  add column if not exists outcomes_ar             jsonb not null default '[]' check (jsonb_typeof(outcomes_ar) = 'array'),
  add column if not exists includes_ar             jsonb not null default '[]' check (jsonb_typeof(includes_ar) = 'array'),
  add column if not exists certificate_title_ar    text  not null default '' check (char_length(certificate_title_ar) <= 200),
  add column if not exists certificate_description_ar text not null default '' check (char_length(certificate_description_ar) <= 1000);
alter table public.modules
  add column if not exists title_ar text not null default '' check (char_length(title_ar) <= 200);
alter table public.lessons
  add column if not exists title_ar text not null default '' check (char_length(title_ar) <= 200);
alter table public.lesson_content
  add column if not exists intro_ar      text  not null default '' check (char_length(intro_ar) <= 20000),
  add column if not exists objectives_ar jsonb not null default '[]' check (jsonb_typeof(objectives_ar) = 'array'),
  add column if not exists takeaways_ar  jsonb not null default '[]' check (jsonb_typeof(takeaways_ar) = 'array');
alter table public.resources
  add column if not exists title_ar text not null default '' check (char_length(title_ar) <= 200);
alter table public.quizzes
  add column if not exists title_ar       text not null default '' check (char_length(title_ar) <= 200),
  add column if not exists description_ar text not null default '' check (char_length(description_ar) <= 2000);
alter table public.quiz_questions
  add column if not exists prompt_ar  text  not null default '' check (char_length(prompt_ar) <= 2000),
  add column if not exists options_ar jsonb not null default '[]'
    check (jsonb_typeof(options_ar) = 'array' and jsonb_array_length(options_ar) <= 10);
alter table public.quiz_answer_keys
  add column if not exists explanation_ar text not null default '' check (char_length(explanation_ar) <= 4000);
alter table public.exercises
  add column if not exists title_ar    text not null default '' check (char_length(title_ar) <= 200),
  add column if not exists scenario_ar text not null default '' check (char_length(scenario_ar) <= 10000),
  add column if not exists task_ar     text not null default '' check (char_length(task_ar) <= 10000);
alter table public.exercise_solutions
  add column if not exists model_answer_ar       text  not null default '' check (char_length(model_answer_ar) <= 20000),
  add column if not exists key_considerations_ar jsonb not null default '[]' check (jsonb_typeof(key_considerations_ar) = 'array');
alter table public.plans
  add column if not exists name_ar         text  not null default '' check (char_length(name_ar) <= 80),
  add column if not exists tagline_ar      text  not null default '' check (char_length(tagline_ar) <= 300),
  add column if not exists features_ar     jsonb not null default '[]' check (jsonb_typeof(features_ar) = 'array'),
  add column if not exists not_included_ar jsonb not null default '[]' check (jsonb_typeof(not_included_ar) = 'array'),
  add column if not exists cta_ar          text  not null default '' check (char_length(cta_ar) <= 60),
  add column if not exists badge_ar        text  not null default '' check (char_length(badge_ar) <= 40);
-- END ARABIC COLUMNS


create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_track text := new.raw_user_meta_data ->> 'track';
  v_lang  text := new.raw_user_meta_data ->> 'language';
begin
  insert into public.profiles (id, email, full_name, track, role, language)
  values (
    new.id,
    left(new.email, 320),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120),
    case when v_track in ('student', 'professional') then v_track else 'student' end,
    'student',
    case when v_lang in ('en', 'ar') then v_lang else 'en' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.submit_quiz(p_quiz_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid      uuid := auth.uid();
  v_quiz     public.quizzes;
  v_total    integer := 0;
  v_score    integer := 0;
  v_pct      integer;
  v_passed   boolean;
  v_answer   jsonb;
  v_chosen   integer;
  v_correct  boolean;
  v_saved    jsonb := '[]'::jsonb;
  v_marks    jsonb := '[]'::jsonb;
  v_attempt  uuid;
  r          record;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  select * into v_quiz from public.quizzes where id = p_quiz_id;
  if not found then
    raise exception 'quiz_not_found' using errcode = 'P0002';
  end if;

  if not public.can_read_quiz(p_quiz_id) then
    raise exception 'no_access' using errcode = '42501';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) not in ('array', 'object') then
    raise exception 'invalid_answers' using errcode = '22023';
  end if;

  for r in
    select q.id, q.position, k.correct_index, coalesce(k.explanation, '') as explanation,
           coalesce(k.explanation_ar, '') as explanation_ar
    from public.quiz_questions q
    left join public.quiz_answer_keys k on k.question_id = q.id
    where q.quiz_id = p_quiz_id
    order by q.position, q.id
  loop
    v_answer := case jsonb_typeof(p_answers)
                  when 'array' then p_answers -> v_total
                  else p_answers -> (r.id::text)
                end;
    v_chosen := case
                  when jsonb_typeof(v_answer) = 'number' and v_answer::text ~ '^[0-9]{1,2}$'
                  then v_answer::text::integer
                end;
    v_correct := v_chosen is not null and v_chosen = r.correct_index;
    if v_correct then v_score := v_score + 1; end if;
    v_total := v_total + 1;

    v_saved := v_saved || jsonb_build_array(jsonb_build_object('question_id', r.id, 'chosen', v_chosen));
    v_marks := v_marks || jsonb_build_array(jsonb_build_object(
      'question_id', r.id, 'chosen', v_chosen, 'is_correct', v_correct,
      'correct_index', r.correct_index, 'explanation', r.explanation,
      'explanation_ar', r.explanation_ar));
  end loop;

  if v_total = 0 then
    raise exception 'quiz_has_no_questions' using errcode = 'P0002';
  end if;

  v_pct    := round(v_score * 100.0 / v_total);
  v_passed := v_pct >= v_quiz.passing_score;

  insert into public.quiz_attempts (user_id, quiz_id, answers, score, total, percentage, passed)
  values (v_uid, p_quiz_id, v_saved, v_score, v_total, v_pct, v_passed)
  returning id into v_attempt;

  return jsonb_build_object(
    'attempt_id', v_attempt,
    'score', v_score,
    'total', v_total,
    'percentage', v_pct,
    'passing_score', v_quiz.passing_score,
    'passed', v_passed,
    'results', case when v_quiz.kind = 'knowledge_check' then v_marks else '[]'::jsonb end
  );
end;
$$;

create or replace function public.check_knowledge_answer(p_question_id uuid, p_chosen_index integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_quiz      public.quizzes;
  v_options   integer;
  v_key       integer;
  v_explain   text;
  v_explain_ar text;
  v_correct   boolean;
  v_first     boolean;
  v_counted   boolean;
  v_total     integer;
  v_answered  integer;
  v_score     integer;
  v_pct       integer;
  v_saved     jsonb;
  v_result    jsonb := null;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  select q.* into v_quiz
  from public.quiz_questions qq
  join public.quizzes q on q.id = qq.quiz_id
  where qq.id = p_question_id;
  if not found then
    raise exception 'question_not_found' using errcode = 'P0002';
  end if;

  if v_quiz.kind <> 'knowledge_check' then
    raise exception 'not_a_knowledge_check' using errcode = '42501';
  end if;

  if not public.can_read_quiz(v_quiz.id) then
    raise exception 'no_access' using errcode = '42501';
  end if;

  select jsonb_array_length(options) into v_options from public.quiz_questions where id = p_question_id;
  if p_chosen_index is null or p_chosen_index < 0 or p_chosen_index >= v_options then
    raise exception 'invalid_answer' using errcode = '22023';
  end if;

  -- one student, one quiz at a time: two quick clicks cannot save two attempts
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text || v_quiz.id::text, 0));

  select k.correct_index, coalesce(k.explanation, ''), coalesce(k.explanation_ar, '')
    into v_key, v_explain, v_explain_ar
  from public.quiz_answer_keys k where k.question_id = p_question_id;
  v_correct := v_key is not null and p_chosen_index = v_key;

  insert into public.knowledge_answers (user_id, question_id, quiz_id, chosen_index, is_correct)
  values (v_uid, p_question_id, v_quiz.id, p_chosen_index, v_correct)
  on conflict (user_id, question_id) do nothing;
  get diagnostics v_answered = row_count;
  v_first := v_answered = 1;

  select a.is_correct into v_counted
  from public.knowledge_answers a where a.user_id = v_uid and a.question_id = p_question_id;

  -- every question answered? save the round as an attempt
  select count(*) into v_total from public.quiz_questions where quiz_id = v_quiz.id;
  select count(*), count(*) filter (where a.is_correct)
    into v_answered, v_score
  from public.knowledge_answers a
  join public.quiz_questions qq on qq.id = a.question_id and qq.quiz_id = v_quiz.id
  where a.user_id = v_uid;

  if v_total > 0 and v_answered >= v_total then
    select coalesce(jsonb_agg(jsonb_build_object('question_id', qq.id, 'chosen', a.chosen_index)
                              order by qq.position, qq.id), '[]'::jsonb)
      into v_saved
    from public.quiz_questions qq
    join public.knowledge_answers a on a.question_id = qq.id and a.user_id = v_uid
    where qq.quiz_id = v_quiz.id;

    v_pct := round(v_score * 100.0 / v_total);
    insert into public.quiz_attempts (user_id, quiz_id, answers, score, total, percentage, passed)
    values (v_uid, v_quiz.id, v_saved, v_score, v_total, v_pct, v_pct >= v_quiz.passing_score);

    delete from public.knowledge_answers where user_id = v_uid and quiz_id = v_quiz.id;

    v_result := jsonb_build_object(
      'score', v_score, 'total', v_total, 'percentage', v_pct,
      'passing_score', v_quiz.passing_score, 'passed', v_pct >= v_quiz.passing_score);
  end if;

  return jsonb_build_object(
    'is_correct',      v_correct,
    'explanation',     v_explain,
    'explanation_ar',  v_explain_ar,
    'first_try',       v_first,
    'counted_correct', coalesce(v_counted, v_correct),
    'result',          v_result
  );
end;
$$;

create or replace function public.catalog_extras()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'exercises', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', e.id, 'lesson_id', e.lesson_id, 'key', e.key, 'title', e.title,
               'title_ar', e.title_ar))
      from public.exercises e
      join public.lessons l on l.id = e.lesson_id
      join public.courses c on c.id = l.course_id
      where l.status = 'published' and c.status = 'published'
    ), '[]'::jsonb),
    'question_counts', coalesce((
      select jsonb_object_agg(q.id, (select count(*) from public.quiz_questions qq where qq.quiz_id = q.id))
      from public.quizzes q
      join public.courses c on c.id = q.course_id
      where c.status = 'published'
    ), '{}'::jsonb)
  );
$$;

-- The return columns grew (course_title_ar), so the old version is dropped first.
drop function if exists public.verify_certificate(text);
create function public.verify_certificate(p_serial text)
returns table (learner_name text, course_title text, issued_at timestamptz, is_valid boolean,
               course_title_ar text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.learner_name, c.course_title, c.issued_at, c.revoked_at is null,
         coalesce(co.title_ar, '')
  from public.certificates c
  left join public.courses co on co.id = c.course_id
  where c.serial = upper(btrim(p_serial));
$$;

-- Privileges: students may change their own language (and nothing new
-- besides). Functions keep the same callers as before.
grant update (full_name, phone, track, weekly_goal, language) on public.profiles to authenticated;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Check: one row, all true.
select
  exists (select 1 from information_schema.columns
          where table_schema = 'public' and table_name = 'profiles' and column_name = 'language') as language_ready,
  (select count(*) from information_schema.columns
   where table_schema = 'public' and column_name like '%\_ar' escape '\') >= 31 as arabic_columns_ready,
  exists (select 1 from information_schema.routines
          where routine_schema = 'public' and routine_name = 'verify_certificate') as verify_ready,
  has_column_privilege('authenticated', 'public.profiles', 'language', 'UPDATE')
    and not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE') as language_only;
