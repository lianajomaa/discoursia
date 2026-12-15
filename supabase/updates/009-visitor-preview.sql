-- =====================================================================
-- UPDATE 009: VISITOR PREVIEW (platform upgrade part 8)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- 1. The free first lesson opens WITHOUT an account: a lesson marked as
--    preview, published, in a published course, can be read by visitors
--    (signed out). That covers its content, its knowledge-check questions,
--    its exercise and the exercise's model answer (a visitor's answer stays
--    in their browser, so the model answer cannot wait for a saved one).
--    Every other lesson, every answer key, the final assessment and every
--    personal table stay exactly as protected as before.
-- 2. check_preview_answer(question, chosen): marks one knowledge-check
--    answer of a PREVIEW lesson for anyone, and saves nothing.
-- 3. profiles.study_goal and profiles.study_days (2, 3 or 5 days a week):
--    the welcome quiz answers, kept on the student's own profile. Sign-up
--    copies them from the sign-up form, so they survive a confirmation
--    link opened on another device.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 3. the study plan answers (owner may change them)
alter table public.profiles add column if not exists study_goal text
  check (study_goal is null or study_goal in ('research', 'ai', 'career'));
alter table public.profiles add column if not exists study_days integer
  check (study_days is null or study_days in (2, 3, 5));

-- ---------------------------------------------------------------------
-- 1. who may open a lesson: a preview lesson is open to everyone now
create or replace function public.can_read_lesson(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or exists (
        select 1
        from public.lessons l
        join public.courses c on c.id = l.course_id
        where l.id = p_lesson_id
          and l.status = 'published'
          and c.status = 'published'
          and (l.is_preview
               or (auth.uid() is not null and public.has_course_access(c.id)))
      );
$$;

-- BEGIN VISITOR PREVIEW
-- Visitors (signed out) read the free lesson's material. The rules are the
-- same functions students use, so only preview lessons pass for them.
drop policy if exists "visitor: read preview content" on public.lesson_content;
create policy "visitor: read preview content" on public.lesson_content
  for select to anon
  using (public.can_read_lesson(lesson_id));

drop policy if exists "visitor: read preview questions" on public.quiz_questions;
create policy "visitor: read preview questions" on public.quiz_questions
  for select to anon
  using (public.can_read_quiz(quiz_id));

drop policy if exists "visitor: read preview exercise" on public.exercises;
create policy "visitor: read preview exercise" on public.exercises
  for select to anon
  using (public.can_read_lesson(lesson_id));

drop policy if exists "visitor: read preview model answer" on public.exercise_solutions;
create policy "visitor: read preview model answer" on public.exercise_solutions
  for select to anon
  using (exists (select 1 from public.exercises e
                 where e.id = exercise_solutions.exercise_id
                   and public.can_read_lesson(e.lesson_id)));

-- Marks one answer of a knowledge check in a free preview lesson, for
-- visitors and students alike. Returns whether it is right and the
-- explanation. Writes nothing: the visitor's answers stay in the browser.
create or replace function public.check_preview_answer(p_question_id uuid, p_chosen_index integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_options    integer;
  v_key        integer;
  v_explain    text;
  v_explain_ar text;
begin
  select jsonb_array_length(qq.options) into v_options
  from public.quiz_questions qq
  join public.quizzes q  on q.id = qq.quiz_id
  join public.lessons l  on l.id = q.lesson_id
  join public.courses c  on c.id = q.course_id
  where qq.id = p_question_id
    and q.kind = 'knowledge_check'
    and l.is_preview
    and l.status = 'published'
    and c.status = 'published';
  if not found then
    raise exception 'no_access' using errcode = '42501';
  end if;

  if p_chosen_index is null or p_chosen_index < 0 or p_chosen_index >= v_options then
    raise exception 'invalid_answer' using errcode = '22023';
  end if;

  select k.correct_index, coalesce(k.explanation, ''), coalesce(k.explanation_ar, '')
    into v_key, v_explain, v_explain_ar
  from public.quiz_answer_keys k where k.question_id = p_question_id;

  return jsonb_build_object(
    'is_correct',     v_key is not null and p_chosen_index = v_key,
    'explanation',    coalesce(v_explain, ''),
    'explanation_ar', coalesce(v_explain_ar, '')
  );
end;
$$;
-- END VISITOR PREVIEW

-- ---------------------------------------------------------------------
-- 3. sign-up keeps the welcome quiz answers (and, as before, the name,
-- track and language). The role is never taken from sign-up data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_track text := new.raw_user_meta_data ->> 'track';
  v_lang  text := new.raw_user_meta_data ->> 'language';
  v_goal  text := new.raw_user_meta_data ->> 'study_goal';
  v_days  text := new.raw_user_meta_data ->> 'study_days';
begin
  insert into public.profiles (id, email, full_name, track, role, language, study_goal, study_days)
  values (
    new.id,
    left(new.email, 320),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120),
    case when v_track in ('student', 'professional') then v_track else 'student' end,
    'student',
    case when v_lang in ('en', 'ar') then v_lang else 'en' end,
    case when v_goal in ('research', 'ai', 'career') then v_goal end,
    case when v_days in ('2', '3', '5') then v_days::integer end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- privileges: visitors may read the four lesson tables (the policies
-- above let only preview lessons through); students may set their plan
grant select on public.lesson_content, public.quiz_questions, public.exercises,
                public.exercise_solutions
  to anon;
grant update (study_goal, study_days) on public.profiles to authenticated;
revoke all on function public.check_preview_answer(uuid, integer) from public;
grant execute on function public.check_preview_answer(uuid, integer) to anon, authenticated;

-- Check: every column should say true.
select
  exists (select 1 from pg_proc where proname = 'check_preview_answer')
    and has_function_privilege('anon', 'public.check_preview_answer(uuid, integer)', 'execute')
    and has_table_privilege('anon', 'public.lesson_content', 'SELECT')
    and not has_table_privilege('anon', 'public.quiz_answer_keys', 'SELECT')
    and has_column_privilege('authenticated', 'public.profiles', 'study_days', 'UPDATE')
    and exists (select 1 from pg_policies where schemaname = 'public'
                and tablename = 'lesson_content' and policyname = 'visitor: read preview content')
    as visitor_preview_ready;
