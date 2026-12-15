-- =====================================================================
-- UPDATE 010: JOURNEY (platform upgrade part 9)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- A lesson is now a guided sequence of steps: Watch, Practice, Check,
-- Apply. "Continue" must reopen the exact step a student left, on any
-- device, so the step is kept next to the lesson on their enrolment:
--   enrollments.last_step  'watch' | 'practice' | 'check' | 'apply' (or empty)
-- The student may write it on their OWN enrolment only (the existing
-- policies "student: enrol self" and "student: update own resume point"
-- already limit every write to user_id = auth.uid()); the column grant
-- below adds last_step to what they may write. Nothing else changes:
-- full_access, completed_at and user_id stay out of the student's reach.
-- =====================================================================

alter table public.enrollments add column if not exists last_step text
  check (last_step is null or last_step in ('watch', 'practice', 'check', 'apply'));

-- privileges: the resume point is the lesson AND its step
grant insert (user_id, course_id, last_lesson_id, last_step) on public.enrollments to authenticated;
grant update (last_lesson_id, last_step) on public.enrollments to authenticated;

-- Check: every column should say true.
select
  exists (select 1 from information_schema.columns
          where table_schema = 'public' and table_name = 'enrollments' and column_name = 'last_step')
    and exists (select 1 from pg_constraint where conname = 'enrollments_last_step_check')
    and has_column_privilege('authenticated', 'public.enrollments', 'last_step', 'UPDATE')
    and not has_column_privilege('authenticated', 'public.enrollments', 'full_access', 'UPDATE')
    and not has_column_privilege('anon', 'public.enrollments', 'last_step', 'UPDATE')
    as journey_ready;
