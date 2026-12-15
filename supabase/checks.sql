-- =====================================================================
-- CHECKS: run after schema.sql and seed.sql. Each block is one result.
-- The SQL Editor shows only the last result, so select one block at a
-- time and press Run, or run the whole file and look at the last table.
-- =====================================================================

-- 1. Is row level security on for every table? Every row should say true.
select c.relname as table_name,
       c.relrowsecurity as rls_on
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by c.relname;

-- 2. Any table WITHOUT row level security? This should return no rows.
select c.relname as table_without_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;

-- 3. Policies on each table, and on storage.
select schemaname, tablename, policyname, cmd as action, roles
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

-- 4. Storage buckets. Expect course-media (public = true) and course-files (public = false).
select id, public from storage.buckets where id in ('course-media', 'course-files') order by id;

-- 5. Row counts. After seed.sql expect: plans 4, courses 2, modules 6,
--    lessons 18, lesson_content 18, resources 12, quizzes 8, exercises 4,
--    exercise_solutions 4, site_settings 5. Questions are 0 until written.
select 'profiles' as table_name, count(*) as row_count from public.profiles
union all select 'plans',                count(*) from public.plans
union all select 'courses',              count(*) from public.courses
union all select 'modules',              count(*) from public.modules
union all select 'lessons',              count(*) from public.lessons
union all select 'lesson_content',       count(*) from public.lesson_content
union all select 'resources',            count(*) from public.resources
union all select 'quizzes',              count(*) from public.quizzes
union all select 'quiz_questions',       count(*) from public.quiz_questions
union all select 'quiz_answer_keys',     count(*) from public.quiz_answer_keys
union all select 'quiz_attempts',        count(*) from public.quiz_attempts
union all select 'exercises',            count(*) from public.exercises
union all select 'exercise_solutions',   count(*) from public.exercise_solutions
union all select 'exercise_submissions', count(*) from public.exercise_submissions
union all select 'subscriptions',        count(*) from public.subscriptions
union all select 'enrollments',          count(*) from public.enrollments
union all select 'lesson_progress',      count(*) from public.lesson_progress
union all select 'certificates',         count(*) from public.certificates
union all select 'payments',             count(*) from public.payments
union all select 'contact_messages',     count(*) from public.contact_messages
union all select 'site_settings',        count(*) from public.site_settings
union all select 'admin_audit_log',      count(*) from public.admin_audit_log
union all select 'lesson_notes',         count(*) from public.lesson_notes
union all select 'lesson_views',         count(*) from public.lesson_views
union all select 'knowledge_answers',    count(*) from public.knowledge_answers
union all select 'support_threads',      count(*) from public.support_threads
union all select 'support_messages',     count(*) from public.support_messages
union all select 'study_plans',          count(*) from public.study_plans
union all select 'course_groups',        count(*) from public.course_groups
union all select 'group_members',        count(*) from public.group_members;

-- 6. SUMMARY (this is the result the SQL Editor shows when you run the
--    whole file). Every row should say PASS.
select check_name, case when ok then 'PASS' else 'FAIL' end as result, detail
from (
  select 1 as n, 'Every table has row level security on' as check_name,
         count(*) filter (where not c.relrowsecurity) = 0 as ok,
         count(*) || ' tables, ' || count(*) filter (where not c.relrowsecurity) || ' without RLS' as detail
  from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
  where ns.nspname = 'public' and c.relkind = 'r'
  union all
  select 2, 'All 32 tables exist',
         count(*) = 32, count(*) || ' tables'
  from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
  where ns.nspname = 'public' and c.relkind = 'r'
  union all
  select 3, 'All 74 policies are in place',
         count(*) = 74, count(*) || ' policies'
  from pg_policies where schemaname = 'public'
  union all
  select 4, 'Storage buckets exist',
         count(*) = 2, string_agg(id || case when public then ' (public)' else ' (private)' end, ', ')
  from storage.buckets where id in ('course-media', 'course-files')
  union all
  select 5, 'Sign-up trigger is installed',
         count(*) = 1, count(*) || ' trigger'
  from pg_trigger where tgname = 'on_auth_user_created'
  union all
  select 6, 'Plans loaded', (select count(*) from public.plans) = 4,
         (select count(*) from public.plans) || ' plans'
  union all
  select 7, 'Courses loaded and published',
         (select count(*) from public.courses where status = 'published') = 2,
         (select count(*) from public.courses where status = 'published') || ' published'
  union all
  select 8, 'Lessons loaded', (select count(*) from public.lessons) = 18,
         (select count(*) from public.lessons) || ' lessons, '
         || (select count(*) from public.lessons where is_preview) || ' previews'
  union all
  select 9, 'Students cannot read quiz answers',
         not has_table_privilege('anon', 'public.quiz_answer_keys', 'select')
         and not exists (select 1 from pg_policies
                         where schemaname = 'public' and tablename = 'quiz_answer_keys'
                           and policyname <> 'admin: full access'),
         'only the admin policy on quiz_answer_keys'
  union all
  select 10, 'Students cannot change their role',
         not has_column_privilege('authenticated', 'public.profiles', 'role', 'update'),
         'role column is not writable'
  union all
  select 11, 'Lesson notes are private (no admin access)',
         not exists (select 1 from pg_policies
                     where schemaname = 'public' and tablename = 'lesson_notes'
                       and policyname not like 'student:%'),
         'only the student who wrote a note can read it'
) checks
order by n;
