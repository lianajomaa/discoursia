-- =====================================================================
-- UPDATE 004: ADMIN ANALYTICS (platform upgrade part 3)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- Adds admin_analytics(range): everything the admin overview shows, for
-- the last 7 days, 30 days or 12 months, with the previous period for
-- comparison. Admins only; it only reads. Day and week boundaries use
-- Kuwait time, and weeks start on Sunday.
-- =====================================================================

-- BEGIN ADMIN ANALYTICS
-- Counts timestamps into equal buckets (days or months) in Kuwait time.
-- A helper for admin_analytics only: nobody may call it directly.
create or replace function public.analytics_buckets(
  p_times timestamptz[], p_start timestamp, p_unit text, p_count integer)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.n order by x.i), '[]'::jsonb)
  from (
    select g.i, count(t.ts)::int as n
    from generate_series(0, p_count - 1) as g(i)
    left join unnest(p_times) as t(ts)
      on (t.ts at time zone 'Asia/Kuwait') >= p_start + g.i * ('1 ' || p_unit)::interval
     and (t.ts at time zone 'Asia/Kuwait') <  p_start + (g.i + 1) * ('1 ' || p_unit)::interval
    group by g.i
  ) x;
$$;

create or replace function public.admin_analytics(p_range text default '30d')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_unit   text;
  v_count  integer;
  v_now    timestamp := now() at time zone 'Asia/Kuwait';
  v_start  timestamp;            -- first bucket, Kuwait time
  v_from   timestamptz;          -- start of this period
  v_before timestamptz;          -- start of the previous period
  v_week   date;                 -- this week's Sunday
  v_paid   text[];
  v_tiles  jsonb;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;

  if p_range = '7d' then v_unit := 'day'; v_count := 7;
  elsif p_range = '30d' then v_unit := 'day'; v_count := 30;
  elsif p_range = '12m' then v_unit := 'month'; v_count := 12;
  else raise exception 'invalid_range' using errcode = '22023';
  end if;

  v_start  := date_trunc(v_unit, v_now) - (v_count - 1) * ('1 ' || v_unit)::interval;
  v_from   := v_start at time zone 'Asia/Kuwait';
  v_before := (v_start - v_count * ('1 ' || v_unit)::interval) at time zone 'Asia/Kuwait';
  v_week   := v_now::date - extract(dow from v_now)::int;
  v_paid   := array(select id from public.plans where price_kwd > 0);

  v_tiles := jsonb_build_object(
    'students', jsonb_build_object(
      'total',    (select count(*) from public.profiles where role = 'student'),
      'period',   (select count(*) from public.profiles where role = 'student' and created_at >= v_from),
      'previous', (select count(*) from public.profiles where role = 'student' and created_at >= v_before and created_at < v_from),
      'trend',    public.analytics_buckets(array(select created_at from public.profiles where role = 'student' and created_at >= v_from), v_start, v_unit, v_count)),
    'paid_plans', jsonb_build_object(
      'total',    (select count(distinct user_id) from public.subscriptions
                   where plan_id = any (v_paid) and status = 'active' and starts_at <= now()
                     and (ends_at is null or ends_at > now())),
      'period',   (select count(*) from public.subscriptions where plan_id = any (v_paid) and starts_at >= v_from and starts_at <= now()),
      'previous', (select count(*) from public.subscriptions where plan_id = any (v_paid) and starts_at >= v_before and starts_at < v_from),
      'trend',    public.analytics_buckets(array(select starts_at from public.subscriptions where plan_id = any (v_paid) and starts_at >= v_from and starts_at <= now()), v_start, v_unit, v_count)),
    'lessons_completed', jsonb_build_object(
      'total',    (select count(*) from public.lesson_progress),
      'period',   (select count(*) from public.lesson_progress where completed_at >= v_from),
      'previous', (select count(*) from public.lesson_progress where completed_at >= v_before and completed_at < v_from),
      'trend',    public.analytics_buckets(array(select completed_at from public.lesson_progress where completed_at >= v_from), v_start, v_unit, v_count)),
    'certificates', jsonb_build_object(
      'total',    (select count(*) from public.certificates where revoked_at is null),
      'period',   (select count(*) from public.certificates where revoked_at is null and issued_at >= v_from),
      'previous', (select count(*) from public.certificates where revoked_at is null and issued_at >= v_before and issued_at < v_from),
      'trend',    public.analytics_buckets(array(select issued_at from public.certificates where revoked_at is null and issued_at >= v_from), v_start, v_unit, v_count))
  );

  return jsonb_build_object(
    'range', p_range,
    'unit', v_unit,
    'from', v_from,
    'tiles', v_tiles,

    -- New students per week, last 12 weeks (Sunday to Saturday, Kuwait time)
    'weekly_signups', (
      select jsonb_agg(jsonb_build_object('week', w.d, 'count', (
               select count(*) from public.profiles p
               where p.role = 'student'
                 and (p.created_at at time zone 'Asia/Kuwait')::date >= w.d
                 and (p.created_at at time zone 'Asia/Kuwait')::date <  w.d + 7)) order by w.d)
      from (select v_week - 7 * g as d from generate_series(0, 11) g) w),

    -- Students by their current plan (no plan = Free)
    'by_plan', (
      select coalesce(jsonb_agg(jsonb_build_object('plan_id', x.plan_id, 'name', x.name, 'count', x.n) order by x.sort, x.name), '[]'::jsonb)
      from (
        select coalesce(pl.id, 'free') plan_id,
               coalesce(pl.name, (select name from public.plans where id = 'free'), 'Free') name,
               coalesce(pl.sort_order, -1) sort,
               count(*) n
        from public.profiles p
        left join lateral (
          select s.plan_id from public.subscriptions s
          where s.user_id = p.id and s.status = 'active' and s.starts_at <= now()
            and (s.ends_at is null or s.ends_at > now())
          order by s.starts_at desc limit 1) cur on true
        left join public.plans pl on pl.id = cur.plan_id
        where p.role = 'student'
        group by 1, 2, 3) x),

    -- Where students stop (all students so far)
    'funnel', jsonb_build_array(
      jsonb_build_object('step', 'signed_up', 'count',
        (select count(*) from public.profiles where role = 'student')),
      jsonb_build_object('step', 'started', 'count',
        (select count(distinct u) from (
           select e.user_id u from public.enrollments e
           union select lp.user_id from public.lesson_progress lp) s
         join public.profiles p on p.id = s.u and p.role = 'student')),
      jsonb_build_object('step', 'module_one', 'count',
        (select count(distinct p.id) from public.profiles p
         where p.role = 'student' and exists (
           select 1 from public.courses c
           cross join lateral (select m.id from public.modules m where m.course_id = c.id order by m.position, m.created_at limit 1) m1
           where exists (select 1 from public.lessons l where l.module_id = m1.id and l.status = 'published')
             and not exists (
               select 1 from public.lessons l
               where l.module_id = m1.id and l.status = 'published'
                 and not exists (select 1 from public.lesson_progress lp where lp.lesson_id = l.id and lp.user_id = p.id))))),
      jsonb_build_object('step', 'passed_final', 'count',
        (select count(distinct a.user_id) from public.quiz_attempts a
         join public.quizzes q on q.id = a.quiz_id and q.kind = 'final_assessment'
         join public.profiles p on p.id = a.user_id and p.role = 'student'
         where a.passed)),
      jsonb_build_object('step', 'certificate', 'count',
        (select count(distinct c.user_id) from public.certificates c
         join public.profiles p on p.id = c.user_id and p.role = 'student'
         where c.revoked_at is null))),

    -- Most opened lessons (all time)
    'top_lessons', (
      select coalesce(jsonb_agg(x order by x.opens desc, x.title), '[]'::jsonb)
      from (
        select l.id, l.key, l.title, c.slug course_slug, c.title course_title,
               sum(v.open_count)::int opens, count(*)::int students
        from public.lesson_views v
        join public.lessons l on l.id = v.lesson_id
        join public.courses c on c.id = l.course_id
        group by l.id, l.key, l.title, c.slug, c.title
        order by opens desc, l.title
        limit 5) x),

    -- Newest students with plan and overall progress
    'newest_students', (
      select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb)
      from (
        select p.id, p.full_name, p.email, p.created_at,
               cur.plan_id, pl.name plan_name,
               coalesce((
                 select round(100.0 * count(lp.id) / nullif(count(l.id), 0))::int
                 from public.enrollments e
                 join public.lessons l on l.course_id = e.course_id and l.status = 'published'
                 left join public.lesson_progress lp on lp.lesson_id = l.id and lp.user_id = p.id
                 where e.user_id = p.id), 0) progress
        from public.profiles p
        left join lateral (
          select s.plan_id from public.subscriptions s
          where s.user_id = p.id and s.status = 'active' and s.starts_at <= now()
            and (s.ends_at is null or s.ends_at > now())
          order by s.starts_at desc limit 1) cur on true
        left join public.plans pl on pl.id = cur.plan_id
        where p.role = 'student'
        order by p.created_at desc
        limit 8) x),

    -- Recent activity: sign-ups, checks passed, certificates, messages
    'activity', (
      select coalesce(jsonb_agg(x order by x.at desc), '[]'::jsonb)
      from (
        (select 'signup' kind, p.created_at at, p.id user_id, null::uuid ref_id,
                coalesce(nullif(p.full_name, ''), p.email) who, null::text what
         from public.profiles p where p.role = 'student'
         order by p.created_at desc limit 12)
        union all
        (select 'check_passed', a.created_at, a.user_id, a.quiz_id,
                coalesce(nullif(p.full_name, ''), p.email), coalesce(l.title, q.title)
         from public.quiz_attempts a
         join public.quizzes q on q.id = a.quiz_id and q.kind = 'knowledge_check'
         left join public.lessons l on l.id = q.lesson_id
         join public.profiles p on p.id = a.user_id
         where a.passed
         order by a.created_at desc limit 12)
        union all
        (select 'certificate', c.issued_at, c.user_id, c.id, c.learner_name, c.course_title
         from public.certificates c where c.revoked_at is null
         order by c.issued_at desc limit 12)
        union all
        (select 'message', m.created_at, null::uuid, m.id, m.name, nullif(m.topic, '')
         from public.contact_messages m
         order by m.created_at desc limit 12)
        order by 2 desc
        limit 12) x)
  );
end;
$$;

revoke all on function public.analytics_buckets(timestamptz[], timestamp, text, integer) from public, anon, authenticated;
revoke all on function public.admin_analytics(text) from public, anon;
grant execute on function public.admin_analytics(text) to authenticated;
-- END ADMIN ANALYTICS

-- Check: one row, both true.
select
  exists (select 1 from pg_proc where proname = 'admin_analytics') as analytics_ready,
  not has_function_privilege('anon', 'public.admin_analytics(text)', 'execute') as visitors_blocked;
