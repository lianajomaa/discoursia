-- =====================================================================
-- UPDATE 012: STUDY PLAN, DAILY GOAL AND STREAK REWARDS (platform upgrade part 11)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- study_plans   one plan per student and course: the study days of the
--               week (0 = Sunday ... 6 = Saturday), the steps per study
--               session, and the day the plan starts (starts_on).
--
-- A STEP is one lesson, one knowledge check, one exercise or the final
-- assessment (the same unit everywhere). A step is done when the lesson is
-- completed, the knowledge check or final assessment is first passed, or
-- the exercise is submitted. Only published lessons of published courses
-- count; knowledge checks and the final assessment count once they have
-- questions.
--
-- Days are Kuwait days (Asia/Kuwait); weeks run Sunday to Saturday.
--
-- Plan status (computed on read, from real records, never stored):
--   steps done before starts_on are the starting point; from starts_on the
--   plan expects steps_per_session steps on every study day, until the
--   course is done. Today's session is not "due" until today is over:
--     behind    fewer steps since starts_on than the study days BEFORE today expect
--     ahead     more steps than the study days up to AND including today expect
--     on_track  in between;  finished  every step done
--   Changing the days or the steps per session, or "restart my plan", starts
--   the plan again from today. Progress is never touched.
--
-- Streak rewards (computed on read by learning_streak, never stored):
--   active day   a Kuwait day with a completed lesson, a passed knowledge
--                check or final assessment, or a submitted exercise (the
--                same rule my_learning_stats used before)
--   streak       consecutive active days up to today; today without
--                activity yet does not break it
--   weekly goal  profiles.weekly_goal, counted in STEPS (Sunday-Saturday)
--   freeze       one is earned on the day the week's steps reach the weekly
--                goal (once per week); at most two are kept (more are not
--                added). A missed day (not today) while a streak is running
--                uses one freeze automatically and the streak carries on
--                (the frozen day keeps the streak, it does not add to it).
--                With no freeze left, a missed day ends the streak.
--   badges       3, 7, 14 and 30 days: earned when the streak (freezes
--                included) has ever reached that length
--
-- Security: nobody writes study_plans directly. Students change their own
-- plan only through set_study_plan / start_study_plan / restart_study_plan.
-- There is no reward, freeze, badge or streak table at all: everything is
-- worked out by security definer functions from the student's own records,
-- so the browser can never award anything. The working functions
-- (done_steps, course_step_total, study_plan_status, learning_streak) are
-- callable by nobody but the database itself.
-- =====================================================================

-- BEGIN STUDY PLAN
create table if not exists public.study_plans (
  user_id            uuid not null references public.profiles (id) on delete cascade,
  course_id          uuid not null references public.courses (id) on delete cascade,
  study_days         smallint[] not null
                     check (cardinality(study_days) between 1 and 7
                            and study_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  steps_per_session  smallint not null default 1 check (steps_per_session between 1 and 10),
  starts_on          date not null default ((now() at time zone 'Asia/Kuwait')::date),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index if not exists study_plans_course_idx on public.study_plans (course_id);

alter table public.study_plans enable row level security;

drop trigger if exists set_updated_at on public.study_plans;
create trigger set_updated_at before update on public.study_plans
  for each row execute function public.set_updated_at();

drop policy if exists "student: read own plans" on public.study_plans;
create policy "student: read own plans" on public.study_plans
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admin: read" on public.study_plans;
create policy "admin: read" on public.study_plans
  for select to authenticated
  using ((select public.is_admin()));

-- Every step a student has done, with the Kuwait day it was first done.
-- Internal: used by the functions below, callable by nobody else.
create or replace function public.done_steps(p_uid uuid)
returns table (course_id uuid, day date)
language sql
stable
security definer
set search_path = ''
as $$
  select l.course_id, (lp.completed_at at time zone 'Asia/Kuwait')::date
    from public.lesson_progress lp
    join public.lessons l on l.id = lp.lesson_id and l.status = 'published'
    join public.courses c on c.id = l.course_id and c.status = 'published'
   where lp.user_id = p_uid
  union all
  select q.course_id, (min(a.created_at) at time zone 'Asia/Kuwait')::date
    from public.quiz_attempts a
    join public.quizzes q on q.id = a.quiz_id
    join public.courses c on c.id = q.course_id and c.status = 'published'
   where a.user_id = p_uid and a.passed
     and (q.lesson_id is null
          or exists (select 1 from public.lessons l where l.id = q.lesson_id and l.status = 'published'))
   group by q.id, q.course_id
  union all
  select l.course_id, (s.submitted_at at time zone 'Asia/Kuwait')::date
    from public.exercise_submissions s
    join public.exercises e on e.id = s.exercise_id
    join public.lessons l on l.id = e.lesson_id and l.status = 'published'
    join public.courses c on c.id = l.course_id and c.status = 'published'
   where s.user_id = p_uid;
$$;

-- How many steps a course has. Internal.
create or replace function public.course_step_total(p_course uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(*) from public.lessons l
      where l.course_id = p_course and l.status = 'published')::integer
  + (select count(*) from public.quizzes q
       join public.lessons l on l.id = q.lesson_id and l.status = 'published'
      where q.course_id = p_course and q.kind = 'knowledge_check'
        and exists (select 1 from public.quiz_questions x where x.quiz_id = q.id))::integer
  + (select count(*) from public.exercises e
       join public.lessons l on l.id = e.lesson_id and l.status = 'published'
      where l.course_id = p_course)::integer
  + (select count(*) from public.quizzes q
      where q.course_id = p_course and q.kind = 'final_assessment'
        and exists (select 1 from public.quiz_questions x where x.quiz_id = q.id))::integer;
$$;

-- Where one plan stands on a given day. Internal (p_today lets the tests
-- pick the day; students reach it through my_study_plans).
create or replace function public.study_plan_status(p_uid uuid, p_course uuid, p_today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_plan          public.study_plans;
  v_total         integer;
  v_before        integer;
  v_since         integer;
  v_today_done    integer;
  v_done          integer;
  v_left_at_start integer;
  v_sps           integer;
  v_needed        integer;
  v_sessions_pre  integer;
  v_study_today   boolean;
  v_due_pre       integer;
  v_due_today     integer;
  v_status        text;
  v_diff          integer := 0;
  v_finish        date;
  v_next          date;
  v_goal          integer := 0;
  v_days          integer;
begin
  select * into v_plan from public.study_plans sp where sp.user_id = p_uid and sp.course_id = p_course;
  if not found then
    return null;
  end if;

  v_sps   := v_plan.steps_per_session;
  v_days  := cardinality(v_plan.study_days);
  v_total := public.course_step_total(p_course);

  select count(*) filter (where d.day < v_plan.starts_on),
         count(*) filter (where d.day >= v_plan.starts_on and d.day <= p_today),
         count(*) filter (where d.day = p_today)
    into v_before, v_since, v_today_done
    from public.done_steps(p_uid) d
   where d.course_id = p_course;

  v_done          := v_before + v_since;
  v_left_at_start := greatest(0, v_total - v_before);
  v_needed        := ceil(v_left_at_start::numeric / v_sps)::integer;
  v_study_today   := extract(dow from p_today)::smallint = any (v_plan.study_days);

  -- study days from starts_on up to yesterday
  select count(*) into v_sessions_pre
    from generate_series(v_plan.starts_on, p_today - 1, interval '1 day') g
   where extract(dow from g)::smallint = any (v_plan.study_days);

  v_due_pre   := least(v_left_at_start, v_sessions_pre * v_sps);
  v_due_today := least(v_left_at_start, (v_sessions_pre + case when v_study_today then 1 else 0 end) * v_sps);

  if v_total > 0 and v_done >= v_total then
    v_status := 'finished';
  elsif v_since < v_due_pre then
    v_status := 'behind';
    v_diff := v_due_pre - v_since;
  elsif v_since > v_due_today then
    v_status := 'ahead';
    v_diff := v_since - v_due_today;
  else
    v_status := 'on_track';
  end if;

  -- the planned finish: the study day of the last session needed
  if v_needed > 0 then
    select g::date into v_finish
      from generate_series(v_plan.starts_on, v_plan.starts_on + (v_needed / v_days + 2) * 7, interval '1 day') g
     where extract(dow from g)::smallint = any (v_plan.study_days)
     order by g
    offset v_needed - 1
     limit 1;
  else
    v_finish := v_plan.starts_on;
  end if;

  select g::date into v_next
    from generate_series(p_today + 1, p_today + 7, interval '1 day') g
   where extract(dow from g)::smallint = any (v_plan.study_days)
   order by g
   limit 1;

  -- today's goal: one session on a study day, never more than what is left
  if v_study_today and v_status <> 'finished' then
    v_goal := least(v_sps, greatest(0, v_total - (v_done - v_today_done)));
  end if;

  return jsonb_build_object(
    'course_id',         p_course,
    'study_days',        to_jsonb(v_plan.study_days),
    'steps_per_session', v_sps,
    'starts_on',         v_plan.starts_on,
    'total_steps',       v_total,
    'done_steps',        v_done,
    'remaining',         greatest(0, v_total - v_done),
    'expected_by_today', least(v_total, v_before + v_due_pre),
    'status',            v_status,
    'steps',             v_diff,
    'finish_on',         v_finish,
    'sessions',          v_needed,
    'today',             p_today,
    'is_study_day',      v_study_today,
    'today_goal',        v_goal,
    'today_done',        v_today_done,
    'today_met',         v_goal > 0 and v_today_done >= v_goal,
    'next_session',      v_next
  );
end;
$$;

-- Streak, freezes and badges on a given day. Internal (see the rules at the top).
create or replace function public.learning_streak(p_uid uuid, p_today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days       date[];
  v_steps      jsonb;
  v_goal       integer;
  v_day        date;
  v_streak     integer := 0;
  v_longest    integer := 0;
  v_freezes    integer := 0;
  v_earned     integer := 0;
  v_used       integer := 0;
  v_frozen     date[] := '{}';
  v_week_steps integer := 0;
  v_week_met   boolean := false;
begin
  select coalesce(array_agg(d order by d), '{}') into v_days
  from (
    select (lp.completed_at at time zone 'Asia/Kuwait')::date as d
      from public.lesson_progress lp where lp.user_id = p_uid
    union
    select (a.created_at at time zone 'Asia/Kuwait')::date
      from public.quiz_attempts a where a.user_id = p_uid and a.passed
    union
    select (s.submitted_at at time zone 'Asia/Kuwait')::date
      from public.exercise_submissions s where s.user_id = p_uid
  ) active
  where d <= p_today;

  select coalesce(jsonb_object_agg(day::text, n), '{}') into v_steps
  from (select ds.day, count(*) as n from public.done_steps(p_uid) ds where ds.day <= p_today group by ds.day) per_day;

  select coalesce(p.weekly_goal, 5) into v_goal from public.profiles p where p.id = p_uid;
  v_goal := coalesce(v_goal, 5);

  if cardinality(v_days) > 0 then
    v_day := v_days[1];
    while v_day <= p_today loop
      if extract(dow from v_day) = 0 or v_day = v_days[1] then
        v_week_steps := 0;
        v_week_met := false;
      end if;

      if v_day = any (v_days) then
        v_streak := v_streak + 1;
        v_longest := greatest(v_longest, v_streak);
      elsif v_day < p_today then
        if v_streak > 0 and v_freezes > 0 then
          v_freezes := v_freezes - 1;
          v_used := v_used + 1;
          v_frozen := v_frozen || v_day;
        else
          v_streak := 0;
        end if;
      end if;

      v_week_steps := v_week_steps + coalesce((v_steps ->> v_day::text)::integer, 0);
      if not v_week_met and v_week_steps >= v_goal then
        v_week_met := true;
        v_earned := v_earned + 1;
        v_freezes := least(2, v_freezes + 1);
      end if;

      v_day := v_day + 1;
    end loop;
  end if;

  return jsonb_build_object(
    'streak_days',      v_streak,
    'longest_streak',   v_longest,
    'freezes',          v_freezes,
    'freezes_earned',   v_earned,
    'freezes_used',     v_used,
    'frozen_days',      to_jsonb(v_frozen),
    'steps_this_week',  v_week_steps,
    'weekly_goal',      v_goal,
    'weekly_goal_met',  v_week_met,
    'badges', jsonb_build_array(
      jsonb_build_object('key', 'streak_3',  'earned', v_longest >= 3),
      jsonb_build_object('key', 'streak_7',  'earned', v_longest >= 7),
      jsonb_build_object('key', 'streak_14', 'earned', v_longest >= 14),
      jsonb_build_object('key', 'streak_30', 'earned', v_longest >= 30)
    )
  );
end;
$$;

-- The student's own numbers for My learning. Same as before (update 002),
-- with the streak, freezes and badges from learning_streak, and the weekly
-- goal counted in steps.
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
  v_lessons     integer;
  v_minutes     integer;
  v_this_week   integer;
  v_checks      integer;
  v_certs       integer;
  v_module_done boolean;
  v_course_done boolean;
  v_week        jsonb;
  v_streak      jsonb;
  v_frozen      date[];
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  v_week_start := v_today - extract(dow from v_today)::integer;   -- Sunday
  v_streak := public.learning_streak(v_uid, v_today);
  select coalesce(array_agg(x::date), '{}') into v_frozen
    from jsonb_array_elements_text(v_streak -> 'frozen_days') x;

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

  -- this week, Sunday to Saturday (a day a freeze covered is marked frozen)
  select jsonb_agg(jsonb_build_object(
           'date',   g.d,
           'active', g.d = any (v_days),
           'frozen', g.d = any (v_frozen),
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

  -- a whole course, by the same rules issue_certificate uses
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
    'streak_days',       (v_streak ->> 'streak_days')::integer,
    'longest_streak',    (v_streak ->> 'longest_streak')::integer,
    'freezes',           (v_streak ->> 'freezes')::integer,
    'freezes_used',      (v_streak ->> 'freezes_used')::integer,
    'today',             v_today,
    'week',              v_week,
    'lessons_this_week', v_this_week,
    'steps_this_week',   (v_streak ->> 'steps_this_week')::integer,
    'weekly_goal',       (v_streak ->> 'weekly_goal')::integer,
    'weekly_goal_met',   (v_streak ->> 'weekly_goal_met')::boolean,
    'achievements', jsonb_build_array(
      jsonb_build_object('key', 'first_lesson',      'earned', v_lessons > 0),
      jsonb_build_object('key', 'first_check',       'earned', v_checks > 0),
      jsonb_build_object('key', 'streak_3',          'earned', (v_streak ->> 'longest_streak')::integer >= 3),
      jsonb_build_object('key', 'streak_5',          'earned', (v_streak ->> 'longest_streak')::integer >= 5),
      jsonb_build_object('key', 'streak_7',          'earned', (v_streak ->> 'longest_streak')::integer >= 7),
      jsonb_build_object('key', 'streak_14',         'earned', (v_streak ->> 'longest_streak')::integer >= 14),
      jsonb_build_object('key', 'streak_30',         'earned', (v_streak ->> 'longest_streak')::integer >= 30),
      jsonb_build_object('key', 'module_complete',   'earned', v_module_done),
      jsonb_build_object('key', 'course_complete',   'earned', v_course_done),
      jsonb_build_object('key', 'first_certificate', 'earned', v_certs > 0)
    )
  );
end;
$$;

-- Every plan of the signed-in student, with where it stands today.
create or replace function public.my_study_plans()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(public.study_plan_status(v_uid, sp.course_id, v_today) order by sp.created_at)
      from public.study_plans sp
     where sp.user_id = v_uid
  ), '[]'::jsonb);
end;
$$;

-- The student makes or changes their own plan for one course. Days are
-- 0 (Sunday) to 6 (Saturday); steps per session 1 to 10. A new plan, or a
-- change to the days or the steps, starts from today. Returns the status.
create or replace function public.set_study_plan(p_course uuid, p_days integer[], p_steps integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
  v_days  smallint[];
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.courses c where c.id = p_course
                 and (c.status = 'published' or public.is_admin())) then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;
  if p_days is null or exists (select 1 from unnest(p_days) d where d is null or d < 0 or d > 6) then
    raise exception 'invalid_days' using errcode = '22023';
  end if;
  select array_agg(distinct d::smallint order by d::smallint) into v_days from unnest(p_days) d;
  if v_days is null or cardinality(v_days) = 0 then
    raise exception 'invalid_days' using errcode = '22023';
  end if;
  if p_steps is null or p_steps < 1 or p_steps > 10 then
    raise exception 'invalid_steps' using errcode = '22023';
  end if;

  insert into public.study_plans (user_id, course_id, study_days, steps_per_session, starts_on)
  values (v_uid, p_course, v_days, p_steps, v_today)
  on conflict (user_id, course_id) do update
    set study_days = excluded.study_days,
        steps_per_session = excluded.steps_per_session,
        starts_on = case
          when public.study_plans.study_days = excluded.study_days
           and public.study_plans.steps_per_session = excluded.steps_per_session
          then public.study_plans.starts_on
          else excluded.starts_on
        end;

  return public.study_plan_status(v_uid, p_course, v_today);
end;
$$;

-- Starting a course: the plan from the welcome quiz answers, when there is
-- none yet. 2 days = Sunday, Wednesday; 3 = Sunday, Tuesday, Thursday;
-- 5 = Sunday to Thursday (the Gulf work week); one step a session.
-- Returns the plan's status, or null when the student has no welcome
-- answers (the page then asks them, on one screen).
create or replace function public.start_study_plan(p_course uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
  v_n     integer;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  if exists (select 1 from public.study_plans sp where sp.user_id = v_uid and sp.course_id = p_course) then
    return public.study_plan_status(v_uid, p_course, v_today);
  end if;
  if not exists (select 1 from public.courses c where c.id = p_course
                 and (c.status = 'published' or public.is_admin())) then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;
  select p.study_days into v_n from public.profiles p where p.id = v_uid;
  if v_n is null then
    return null;
  end if;
  insert into public.study_plans (user_id, course_id, study_days, steps_per_session, starts_on)
  values (v_uid, p_course,
          case v_n when 2 then array[0, 3]::smallint[]
                   when 3 then array[0, 2, 4]::smallint[]
                   else array[0, 1, 2, 3, 4]::smallint[] end,
          1, v_today)
  on conflict (user_id, course_id) do nothing;
  return public.study_plan_status(v_uid, p_course, v_today);
end;
$$;

-- "Restart my plan": the plan counts again from today. Progress stays.
create or replace function public.restart_study_plan(p_course uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  update public.study_plans set starts_on = v_today
   where user_id = v_uid and course_id = p_course;
  if not found then
    raise exception 'plan_not_found' using errcode = 'P0002';
  end if;
  return public.study_plan_status(v_uid, p_course, v_today);
end;
$$;
-- END STUDY PLAN

-- privileges: read your own plan; every write goes through the functions;
-- the working functions are for the database only
revoke all on public.study_plans from anon, authenticated;
grant select on public.study_plans to authenticated;
revoke all on function public.done_steps(uuid) from public, anon, authenticated;
revoke all on function public.course_step_total(uuid) from public, anon, authenticated;
revoke all on function public.study_plan_status(uuid, uuid, date) from public, anon, authenticated;
revoke all on function public.learning_streak(uuid, date) from public, anon, authenticated;
revoke all on function public.my_study_plans() from public, anon;
revoke all on function public.set_study_plan(uuid, integer[], integer) from public, anon;
revoke all on function public.start_study_plan(uuid) from public, anon;
revoke all on function public.restart_study_plan(uuid) from public, anon;
revoke all on function public.my_learning_stats() from public, anon;
grant execute on function public.my_study_plans() to authenticated;
grant execute on function public.set_study_plan(uuid, integer[], integer) to authenticated;
grant execute on function public.start_study_plan(uuid) to authenticated;
grant execute on function public.restart_study_plan(uuid) to authenticated;
grant execute on function public.my_learning_stats() to authenticated;

-- Check: every column should say true.
select
  exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'study_plans' and rowsecurity)
    and exists (select 1 from pg_proc where proname = 'set_study_plan')
    and exists (select 1 from pg_proc where proname = 'learning_streak')
    and has_function_privilege('authenticated', 'public.my_study_plans()', 'execute')
    and not has_function_privilege('authenticated', 'public.learning_streak(uuid, date)', 'execute')
    and not has_function_privilege('authenticated', 'public.study_plan_status(uuid, uuid, date)', 'execute')
    and not has_function_privilege('authenticated', 'public.done_steps(uuid)', 'execute')
    and not has_function_privilege('anon', 'public.set_study_plan(uuid, integer[], integer)', 'execute')
    and not has_table_privilege('authenticated', 'public.study_plans', 'INSERT')
    and not has_table_privilege('authenticated', 'public.study_plans', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.study_plans', 'DELETE')
    and not has_table_privilege('anon', 'public.study_plans', 'SELECT')
    as study_plan_ready;
