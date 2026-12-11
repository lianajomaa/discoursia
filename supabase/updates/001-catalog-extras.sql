-- =====================================================================
-- UPDATE 001 (phase 3): catalog_extras()
-- Run once in the Supabase SQL Editor on a project that already has
-- schema.sql. Safe to run again. A new project gets this from schema.sql.
-- =====================================================================

-- Public outline details the catalogue needs but visitors cannot read from
-- the protected tables: which lessons have an exercise (id, key and title
-- only, never the scenario or task) and how many questions each quiz has
-- (a number only, never the questions). Published courses and lessons only.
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
               'id', e.id, 'lesson_id', e.lesson_id, 'key', e.key, 'title', e.title))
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

revoke all on function public.catalog_extras() from public, anon, authenticated;
grant execute on function public.catalog_extras() to anon, authenticated;

-- Should return {"exercises": [...4 items...], "question_counts": {...}}
select public.catalog_extras();
