-- =====================================================================
-- UPDATE 002 — student portal (docs/platform-upgrade.md, part 1)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- 1. profiles.weekly_goal: lessons a week the student aims for (1–14).
--    Students can change their own; nobody else's.
-- 2. my_learning_stats(): the signed-in student's numbers, streak, this
--    week, and achievements, all worked out from their own records.
--    Achievements are never stored, so the browser cannot award them.
-- =====================================================================

alter table public.profiles
  add column if not exists weekly_goal integer not null default 5
  check (weekly_goal between 1 and 14);

grant update (weekly_goal) on public.profiles to authenticated;

-- Days run on Kuwait time; weeks run Sunday to Saturday.
-- A day is active when the student completed a lesson, passed a quiz or
-- submitted an exercise. The streak counts back from today, or from
-- yesterday when today has no activity yet (so it does not drop to 0
-- every morning).
create or replace function public.my_learning_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := auth.uid();
  v_today       date := (now() at time zone 'Asia/Kuwait')::date;
  v_week_start  date;
  v_days        date[];
  v_day         date;
  v_streak      integer := 0;
  v_longest     integer := 0;
  v_lessons     integer;
  v_minutes     integer;
  v_this_week   integer;
  v_checks      integer;
  v_certs       integer;
  v_goal        integer;
  v_module_done boolean;
  v_course_done boolean;
  v_week        jsonb;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  v_week_start := v_today - extract(dow from v_today)::integer;   -- Sunday

  -- every active day, Kuwait time
  select coalesce(array_agg(d order by d), '{}') into v_days
  from (
    select (lp.completed_at at time zone 'Asia/Kuwait')::date as d
      from public.lesson_progress lp where lp.user_id = v_uid
    union
    select (a.created_at at time zone 'Asia/Kuwait')::date
      from public.quiz_attempts a where a.user_id = v_uid and a.passed
    union
    select (s.submitted_at at time zone 'Asia/Kuwait')::date
      from public.exercise_submissions s where s.user_id = v_uid
  ) active;

  -- current streak
  v_day := case when v_today = any (v_days) then v_today else v_today - 1 end;
  while v_day = any (v_days) loop
    v_streak := v_streak + 1;
    v_day := v_day - 1;
  end loop;

  -- longest streak ever (consecutive days share the same date minus row number)
  select coalesce(max(n), 0) into v_longest
  from (
    select count(*) as n
    from (select d, d - (row_number() over (order by d))::integer as grp from unnest(v_days) as d) t
    group by grp
  ) runs;

  -- this week, Sunday to Saturday
  select jsonb_agg(jsonb_build_object(
           'date',   g.d,
           'active', g.d = any (v_days),
           'today',  g.d = v_today,
           'future', g.d > v_today) order by g.d)
    into v_week
  from (select (v_week_start + i) as d from generate_series(0, 6) as i) g;

  select count(*), coalesce(sum(l.duration_minutes), 0),
         count(*) filter (where (lp.completed_at at time zone 'Asia/Kuwait')::date >= v_week_start)
    into v_lessons, v_minutes, v_this_week
  from public.lesson_progress lp
  join public.lessons l on l.id = lp.lesson_id
  where lp.user_id = v_uid;

  select count(distinct a.quiz_id) into v_checks
  from public.quiz_attempts a
  join public.quizzes q on q.id = a.quiz_id and q.kind = 'knowledge_check'
  where a.user_id = v_uid and a.passed;

  select count(*) into v_certs
  from public.certificates c
  where c.user_id = v_uid and c.revoked_at is null;

  select p.weekly_goal into v_goal from public.profiles p where p.id = v_uid;

  -- a module of a published course with every published lesson complete
  select exists (
    select 1
    from public.modules m
    join public.courses c on c.id = m.course_id and c.status = 'published'
    where exists (select 1 from public.lessons l where l.module_id = m.id and l.status = 'published')
      and not exists (
        select 1 from public.lessons l
        where l.module_id = m.id and l.status = 'published'
          and not exists (select 1 from public.lesson_progress lp where lp.user_id = v_uid and lp.lesson_id = l.id)
      )
  ) into v_module_done;

  -- a whole course, by the same rules issue_certificate uses: every
  -- published lesson, and the final assessment if it has questions
  select exists (
    select 1
    from public.courses c
    where c.status = 'published'
      and exists (select 1 from public.lessons l where l.course_id = c.id and l.status = 'published')
      and not exists (
        select 1 from public.lessons l
        where l.course_id = c.id and l.status = 'published'
          and not exists (select 1 from public.lesson_progress lp where lp.user_id = v_uid and lp.lesson_id = l.id)
      )
      and not exists (
        select 1 from public.quizzes q
        where q.course_id = c.id and q.kind = 'final_assessment'
          and exists (select 1 from public.quiz_questions qq where qq.quiz_id = q.id)
          and not exists (select 1 from public.quiz_attempts a where a.user_id = v_uid and a.quiz_id = q.id and a.passed)
      )
  ) into v_course_done;

  return jsonb_build_object(
    'lessons_completed', v_lessons,
    'minutes_learned',   v_minutes,
    'checks_passed',     v_checks,
    'certificates',      v_certs,
    'streak_days',       v_streak,
    'longest_streak',    v_longest,
    'today',             v_today,
    'week',              v_week,
    'lessons_this_week', v_this_week,
    'weekly_goal',       coalesce(v_goal, 5),
    'achievements', jsonb_build_array(
      jsonb_build_object('key', 'first_lesson',      'earned', v_lessons > 0),
      jsonb_build_object('key', 'first_check',       'earned', v_checks > 0),
      jsonb_build_object('key', 'streak_5',          'earned', v_longest >= 5),
      jsonb_build_object('key', 'module_complete',   'earned', v_module_done),
      jsonb_build_object('key', 'course_complete',   'earned', v_course_done),
      jsonb_build_object('key', 'first_certificate', 'earned', v_certs > 0)
    )
  );
end;
$$;

revoke all on function public.my_learning_stats() from public, anon;
grant execute on function public.my_learning_stats() to authenticated;

-- should return one row: weekly_goal column present, function callable
select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'weekly_goal') = 1 as weekly_goal_added,
  has_function_privilege('authenticated', 'public.my_learning_stats()', 'execute') as stats_function_ready;
