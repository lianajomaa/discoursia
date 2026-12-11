-- =====================================================================
-- UPDATE 003 — lesson experience (docs/platform-upgrade.md, part 2)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- 1. lesson_notes: one private note per student per lesson. Only the
--    student who wrote it can read or change it. Admins cannot read
--    notes, because the page promises "Only you can see it".
-- 2. lesson_views: when and how often each student opened each lesson.
--    Written only by record_lesson_view(), which checks the student may
--    open the lesson. Admins can read it (for "Most opened lessons").
-- 3. check_knowledge_answer(): marks ONE knowledge-check answer at a
--    time and keeps the student's first choice for the score. When the
--    last question is answered it saves a normal quiz attempt.
-- 4. submit_quiz(): the final assessment no longer says which questions
--    were right or wrong, only the score, so answers cannot be found by
--    changing one answer at a time.
-- =====================================================================

-- BEGIN LESSON EXPERIENCE
-- ---------------------------------------------------------------------
-- Lesson experience (update 003): notes, views, one-at-a-time checks
-- ---------------------------------------------------------------------

create table if not exists public.lesson_notes (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  body        text not null default '' check (char_length(body) <= 20000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.lesson_views (
  user_id          uuid not null references public.profiles (id) on delete cascade,
  lesson_id        uuid not null references public.lessons (id) on delete cascade,
  first_opened_at  timestamptz not null default now(),
  last_opened_at   timestamptz not null default now(),
  open_count       integer not null default 1 check (open_count >= 1),
  primary key (user_id, lesson_id)
);
create index if not exists lesson_views_lesson_idx on public.lesson_views (lesson_id);

-- The first choice for each question in the round being taken now.
-- Cleared when the round is finished and saved as a quiz attempt.
create table if not exists public.knowledge_answers (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  question_id   uuid not null references public.quiz_questions (id) on delete cascade,
  quiz_id       uuid not null references public.quizzes (id) on delete cascade,
  chosen_index  integer not null check (chosen_index between 0 and 9),
  is_correct    boolean not null,
  created_at    timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index if not exists knowledge_answers_quiz_idx on public.knowledge_answers (user_id, quiz_id);

alter table public.lesson_notes      enable row level security;
alter table public.lesson_views      enable row level security;
alter table public.knowledge_answers enable row level security;

drop trigger if exists set_updated_at on public.lesson_notes;
create trigger set_updated_at before update on public.lesson_notes
  for each row execute function public.set_updated_at();

-- notes: the writer only. No admin policy, on purpose.
drop policy if exists "student: read own notes" on public.lesson_notes;
create policy "student: read own notes" on public.lesson_notes
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: write a note" on public.lesson_notes;
create policy "student: write a note" on public.lesson_notes
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_read_lesson(lesson_id));

drop policy if exists "student: edit own note" on public.lesson_notes;
create policy "student: edit own note" on public.lesson_notes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "student: delete own note" on public.lesson_notes;
create policy "student: delete own note" on public.lesson_notes
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- views: students read their own; admins read all; nobody writes directly
drop policy if exists "student: read own views" on public.lesson_views;
create policy "student: read own views" on public.lesson_views
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admin: read" on public.lesson_views;
create policy "admin: read" on public.lesson_views
  for select to authenticated
  using ((select public.is_admin()));

-- knowledge answers: students read their own; admins read all; nobody writes directly
drop policy if exists "student: read own answers" on public.knowledge_answers;
create policy "student: read own answers" on public.knowledge_answers
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admin: read" on public.knowledge_answers;
create policy "admin: read" on public.knowledge_answers
  for select to authenticated
  using ((select public.is_admin()));

-- Records that the signed-in student opened a lesson. Opening it again
-- within 10 minutes does not add to the count (a refresh is not a visit).
create or replace function public.record_lesson_view(p_lesson_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  if not public.can_read_lesson(p_lesson_id) then
    raise exception 'no_access' using errcode = '42501';
  end if;

  insert into public.lesson_views as v (user_id, lesson_id)
  values (v_uid, p_lesson_id)
  on conflict (user_id, lesson_id) do update
    set open_count = v.open_count
                     + case when v.last_opened_at < now() - interval '10 minutes' then 1 else 0 end,
        last_opened_at = now();
end;
$$;

-- Marks one answer of a knowledge check (never the final assessment).
-- Returns whether it is right and the explanation. The FIRST choice for
-- each question is kept for the score; trying again only gives feedback.
-- When every question has a first choice, the round is saved as a quiz
-- attempt and 'result' holds the score.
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

  select k.correct_index, coalesce(k.explanation, '') into v_key, v_explain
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
    'first_try',       v_first,
    'counted_correct', coalesce(v_counted, v_correct),
    'result',          v_result
  );
end;
$$;
-- END LESSON EXPERIENCE

-- privileges: Supabase gives new tables and functions to everyone by
-- default, so take that away first, then grant exactly what is needed.
revoke all on public.lesson_notes, public.lesson_views, public.knowledge_answers from anon, authenticated;
grant select on public.lesson_notes, public.lesson_views, public.knowledge_answers to authenticated;
grant insert (user_id, lesson_id, body) on public.lesson_notes to authenticated;
grant update (body)                     on public.lesson_notes to authenticated;
grant delete                            on public.lesson_notes to authenticated;

revoke all on function public.record_lesson_view(uuid) from public, anon;
revoke all on function public.check_knowledge_answer(uuid, integer) from public, anon;
grant execute on function public.record_lesson_view(uuid) to authenticated;
grant execute on function public.check_knowledge_answer(uuid, integer) to authenticated;

-- BEGIN SUBMIT QUIZ
-- Mark a quiz inside the database and save the attempt.
-- p_answers is either an array of chosen option numbers in question order
-- ([0, 2, 1]) or an object keyed by question id ({"<uuid>": 2}).
-- A knowledge check returns every question's mark, the right answer and
-- the explanation. The FINAL ASSESSMENT returns only the score: saying
-- which questions were wrong would let answers be found by guessing.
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
    select q.id, q.position, k.correct_index, coalesce(k.explanation, '') as explanation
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
      'correct_index', r.correct_index, 'explanation', r.explanation));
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
-- END SUBMIT QUIZ

revoke all on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- should return one row, all true
select
  (select count(*) from pg_tables where schemaname = 'public'
    and tablename in ('lesson_notes', 'lesson_views', 'knowledge_answers')) = 3 as tables_added,
  (select bool_and(rowsecurity) from pg_tables where schemaname = 'public'
    and tablename in ('lesson_notes', 'lesson_views', 'knowledge_answers')) as security_on,
  not exists (select 1 from pg_policies where schemaname = 'public'
    and tablename = 'lesson_notes' and policyname like 'admin%') as notes_private,
  has_function_privilege('authenticated', 'public.check_knowledge_answer(uuid, integer)', 'execute') as checks_ready;
