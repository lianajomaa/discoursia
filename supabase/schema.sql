-- =====================================================================
-- DISCOURSIA DATABASE SCHEMA
-- ---------------------------------------------------------------------
-- Run this whole file once in the Supabase SQL Editor on a new project.
-- It is safe to run again: tables are only created if missing, and the
-- functions, triggers and policies are replaced with these versions.
--
-- Security lives here, in row level security (RLS), not in React.
-- Every table in the public schema has RLS on. A table with RLS on and no
-- matching policy returns nothing and accepts nothing.
--
-- Order of this file:
--   1. Tables            4. Row level security policies
--   2. Helper functions  5. Privileges (who may touch which columns)
--   3. Triggers          6. Storage buckets and their policies
-- =====================================================================


-- =====================================================================
-- 1. TABLES
-- =====================================================================

-- One row per account. Created automatically when someone signs up.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 120),
  email       text check (email is null or char_length(email) <= 320),
  phone       text check (phone is null or char_length(phone) <= 30),
  track       text not null default 'student' check (track in ('student', 'professional')),
  role        text not null default 'student' check (role in ('student', 'admin')),
  -- lessons a week the student aims for (student portal)
  weekly_goal integer not null default 5 check (weekly_goal between 1 and 14),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Projects created before the weekly goal existed (supabase/updates/002).
alter table public.profiles
  add column if not exists weekly_goal integer not null default 5
  check (weekly_goal between 1 and 14);

-- The welcome quiz answers: goal and days a week (supabase/updates/009).
alter table public.profiles add column if not exists study_goal text
  check (study_goal is null or study_goal in ('research', 'ai', 'career'));
alter table public.profiles add column if not exists study_days integer
  check (study_days is null or study_days in (2, 3, 5));

-- Packages shown on /packages. Prices in KWD with three decimals.
create table if not exists public.plans (
  id                    text primary key
                        check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 60),
  name                  text not null check (char_length(name) between 1 and 80),
  price_kwd             numeric(10,3) not null default 0 check (price_kwd >= 0),
  tagline               text not null default '' check (char_length(tagline) <= 300),
  features              jsonb not null default '[]' check (jsonb_typeof(features) = 'array'),
  not_included          jsonb not null default '[]' check (jsonb_typeof(not_included) = 'array'),
  cta                   text not null default '' check (char_length(cta) <= 60),
  badge                 text check (badge is null or char_length(badge) <= 40),
  highlighted           boolean not null default false,
  -- how many courses the plan unlocks: 0 = none, null = all of them
  course_limit          integer check (course_limit is null or course_limit >= 0),
  includes_certificate  boolean not null default false,
  is_active             boolean not null default true,
  sort_order            integer not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists public.courses (
  id                       uuid primary key default gen_random_uuid(),
  slug                     text not null unique
                           check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  audience                 text not null check (audience in ('students', 'professionals')),
  title                    text not null check (char_length(title) between 1 and 200),
  subtitle                 text not null default '' check (char_length(subtitle) <= 300),
  description              text not null default '' check (char_length(description) <= 2000),
  long_description         text not null default '' check (char_length(long_description) <= 10000),
  level                    text not null default '' check (char_length(level) <= 60),
  duration                 text not null default '' check (char_length(duration) <= 60),
  duration_hours           numeric(5,1) check (duration_hours is null or duration_hours >= 0),
  has_certificate          boolean not null default true,
  outcomes                 jsonb not null default '[]' check (jsonb_typeof(outcomes) = 'array'),
  includes                 jsonb not null default '[]' check (jsonb_typeof(includes) = 'array'),
  certificate_title        text not null default '' check (char_length(certificate_title) <= 200),
  certificate_description  text not null default '' check (char_length(certificate_description) <= 1000),
  cover_url                text check (cover_url is null or char_length(cover_url) <= 500),
  status                   text not null default 'draft'
                           check (status in ('draft', 'published', 'archived')),
  sort_order               integer not null default 0,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create table if not exists public.modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  key         text not null check (key ~ '^[a-z0-9][a-z0-9-]*$' and char_length(key) <= 60),
  title       text not null check (char_length(title) between 1 and 200),
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (course_id, key),
  unique (id, course_id)            -- lets lessons prove their module is in the same course
);

-- Lesson titles are public. What is inside a lesson is in lesson_content.
create table if not exists public.lessons (
  id                uuid primary key default gen_random_uuid(),
  course_id         uuid not null references public.courses (id) on delete cascade,
  module_id         uuid not null,
  key               text not null check (key ~ '^[a-z0-9][a-z0-9-]*$' and char_length(key) <= 60),
  title             text not null check (char_length(title) between 1 and 200),
  duration_minutes  integer not null default 0 check (duration_minutes between 0 and 600),
  position          integer not null default 0,
  is_preview        boolean not null default false,
  status            text not null default 'draft'
                    check (status in ('draft', 'published', 'archived')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (course_id, key),          -- keeps URLs like /learn/prompt-engineering/pe-l1 working
  unique (id, course_id),
  foreign key (module_id, course_id) references public.modules (id, course_id) on delete cascade
);

-- Protected: only a student with access (or anyone, signed in or not, for a free preview lesson).
create table if not exists public.lesson_content (
  lesson_id   uuid primary key references public.lessons (id) on delete cascade,
  video_url   text not null default '' check (char_length(video_url) <= 500),
  intro       text not null default '' check (char_length(intro) <= 20000),
  objectives  jsonb not null default '[]' check (jsonb_typeof(objectives) = 'array'),
  takeaways   jsonb not null default '[]' check (jsonb_typeof(takeaways) = 'array'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Titles are public. The files are in the private "course-files" bucket.
create table if not exists public.resources (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  lesson_id   uuid,                 -- null = a course-wide download
  key         text not null check (key ~ '^[a-z0-9][a-z0-9-]*$' and char_length(key) <= 60),
  title       text not null check (char_length(title) between 1 and 200),
  type        text not null default 'PDF' check (char_length(type) between 1 and 20),
  file_path   text check (file_path is null or char_length(file_path) <= 500),
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (course_id, key),
  foreign key (lesson_id, course_id) references public.lessons (id, course_id) on delete cascade
);

create table if not exists public.quizzes (
  id             uuid primary key default gen_random_uuid(),
  course_id      uuid not null references public.courses (id) on delete cascade,
  lesson_id      uuid,
  kind           text not null check (kind in ('knowledge_check', 'final_assessment')),
  key            text not null check (key ~ '^[a-z0-9][a-z0-9-]*$' and char_length(key) <= 60),
  title          text not null check (char_length(title) between 1 and 200),
  description    text not null default '' check (char_length(description) <= 2000),
  passing_score  integer not null default 70 check (passing_score between 0 and 100),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (course_id, key),
  -- a knowledge check belongs to a lesson; the final assessment to the course
  check ((kind = 'knowledge_check' and lesson_id is not null)
      or (kind = 'final_assessment' and lesson_id is null)),
  foreign key (lesson_id, course_id) references public.lessons (id, course_id) on delete cascade
);

create table if not exists public.quiz_questions (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     uuid not null references public.quizzes (id) on delete cascade,
  position    integer not null default 0,
  prompt      text not null check (char_length(prompt) between 1 and 2000),
  options     jsonb not null
              check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 10),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Admin only. Students never read this table; submit_quiz marks answers.
create table if not exists public.quiz_answer_keys (
  question_id    uuid primary key references public.quiz_questions (id) on delete cascade,
  correct_index  integer not null check (correct_index between 0 and 9),
  explanation    text not null default '' check (char_length(explanation) <= 4000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Written only by submit_quiz.
create table if not exists public.quiz_attempts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  quiz_id     uuid not null references public.quizzes (id) on delete cascade,
  answers     jsonb not null default '[]' check (jsonb_typeof(answers) = 'array'),
  score       integer not null check (score >= 0),
  total       integer not null check (total > 0 and score <= total),
  percentage  integer not null check (percentage between 0 and 100),
  passed      boolean not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.exercises (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null unique references public.lessons (id) on delete cascade,
  key         text not null check (key ~ '^[a-z0-9][a-z0-9-]*$' and char_length(key) <= 60),
  title       text not null check (char_length(title) between 1 and 200),
  scenario    text not null default '' check (char_length(scenario) <= 10000),
  task        text not null default '' check (char_length(task) <= 10000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Shown to a student only after they have submitted their own answer.
create table if not exists public.exercise_solutions (
  exercise_id         uuid primary key references public.exercises (id) on delete cascade,
  model_answer        text not null default '' check (char_length(model_answer) <= 20000),
  key_considerations  jsonb not null default '[]' check (jsonb_typeof(key_considerations) = 'array'),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists public.exercise_submissions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  exercise_id   uuid not null references public.exercises (id) on delete cascade,
  response      text not null check (char_length(response) between 1 and 20000),
  submitted_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, exercise_id)
);

-- Reserved for when MyFatoorah or Tap is added. Written by the server only.
-- Never holds card numbers or any card data.
create table if not exists public.payments (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles (id) on delete set null,
  plan_id       text references public.plans (id) on update cascade,
  amount_kwd    numeric(10,3) not null check (amount_kwd >= 0),
  currency      text not null default 'KWD' check (currency ~ '^[A-Z]{3}$'),
  provider      text not null check (provider in ('myfatoorah', 'tap')),
  provider_ref  text unique check (provider_ref is null or char_length(provider_ref) <= 200),
  method        text check (method is null or char_length(method) <= 30),
  status        text not null default 'pending'
                check (status in ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Written only by admin_grant_plan / admin_revoke_plan (and later the payment server).
create table if not exists public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  plan_id     text not null references public.plans (id) on update cascade,
  status      text not null default 'active' check (status in ('active', 'expired', 'cancelled')),
  starts_at   timestamptz not null default now(),
  ends_at     timestamptz,          -- null = no end date
  source      text not null default 'manual' check (source in ('manual', 'payment')),
  granted_by  uuid references public.profiles (id) on delete set null,
  payment_id  uuid references public.payments (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

-- full_access is set only by unlock_course or an admin, never by the student.
create table if not exists public.enrollments (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  course_id       uuid not null references public.courses (id),
  enrolled_at     timestamptz not null default now(),
  last_lesson_id  uuid,
  -- the step of that lesson the student left (part 9): Continue reopens it
  last_step       text check (last_step is null or last_step in ('watch', 'practice', 'check', 'apply')),
  full_access     boolean not null default false,
  completed_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, course_id),
  foreign key (last_lesson_id, course_id) references public.lessons (id, course_id)
    on delete set null (last_lesson_id)
);
-- databases created before update 010
alter table public.enrollments add column if not exists last_step text
  check (last_step is null or last_step in ('watch', 'practice', 'check', 'apply'));

create table if not exists public.lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  completed_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- Written only by issue_certificate (or an admin, e.g. to revoke).
create table if not exists public.certificates (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  course_id     uuid not null references public.courses (id),
  serial        text not null unique check (serial ~ '^DSC-[A-Z]{2}-[A-Z0-9]{6}$'),
  learner_name  text not null check (char_length(learner_name) between 1 and 120),
  course_title  text not null check (char_length(course_title) between 1 and 200),
  issued_at     timestamptz not null default now(),
  revoked_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 320 and position('@' in email) > 1),
  topic       text not null default '' check (char_length(topic) <= 120),
  message     text not null check (char_length(message) between 1 and 5000),
  status      text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.site_settings (
  key         text primary key check (key ~ '^[a-z0-9_]+$' and char_length(key) <= 60),
  value       jsonb not null default 'null',
  is_public   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Append-only record of what admins did. Written only by the admin_* functions.
create table if not exists public.admin_audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null check (char_length(action) between 1 and 60),
  table_name  text check (table_name is null or char_length(table_name) <= 60),
  row_id      text check (row_id is null or char_length(row_id) <= 200),
  details     jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- Indexes on foreign keys and common lookups
-- ---------------------------------------------------------------------
create index if not exists modules_course_id_idx               on public.modules (course_id, position);
create index if not exists lessons_module_id_idx               on public.lessons (module_id, position);
create index if not exists lessons_course_id_idx               on public.lessons (course_id);
create index if not exists resources_lesson_id_idx             on public.resources (lesson_id);
create index if not exists resources_file_path_idx             on public.resources (file_path);
create index if not exists quizzes_lesson_id_idx               on public.quizzes (lesson_id);
create unique index if not exists quizzes_one_per_lesson       on public.quizzes (lesson_id) where lesson_id is not null;
create unique index if not exists quizzes_one_final_per_course on public.quizzes (course_id) where kind = 'final_assessment';
create index if not exists quiz_questions_quiz_id_idx          on public.quiz_questions (quiz_id, position);
create index if not exists quiz_attempts_user_quiz_idx         on public.quiz_attempts (user_id, quiz_id);
create index if not exists quiz_attempts_quiz_id_idx           on public.quiz_attempts (quiz_id);
create index if not exists exercise_submissions_exercise_idx   on public.exercise_submissions (exercise_id);
create index if not exists payments_user_id_idx                on public.payments (user_id);
create index if not exists payments_plan_id_idx                on public.payments (plan_id);
create index if not exists subscriptions_user_id_idx           on public.subscriptions (user_id);
create index if not exists subscriptions_plan_id_idx           on public.subscriptions (plan_id);
create index if not exists subscriptions_granted_by_idx        on public.subscriptions (granted_by);
create index if not exists subscriptions_payment_id_idx        on public.subscriptions (payment_id);
-- at most one active subscription per person (admin_grant_plan cancels the old one)
create unique index if not exists subscriptions_one_active     on public.subscriptions (user_id) where status = 'active';
create index if not exists enrollments_course_id_idx           on public.enrollments (course_id);
create index if not exists enrollments_last_lesson_idx         on public.enrollments (last_lesson_id, course_id);
create index if not exists lesson_progress_lesson_id_idx       on public.lesson_progress (lesson_id);
create index if not exists certificates_course_id_idx          on public.certificates (course_id);
create index if not exists contact_messages_status_idx         on public.contact_messages (status, created_at desc);
create index if not exists admin_audit_log_actor_idx           on public.admin_audit_log (actor_id, created_at desc);
create index if not exists profiles_role_idx                   on public.profiles (role);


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
-- The written lesson (update 008): shown under the video, or as the main
-- content while a lesson has no video.
alter table public.lesson_content
  add column if not exists body    text not null default '' check (char_length(body) <= 20000),
  add column if not exists body_ar text not null default '' check (char_length(body_ar) <= 20000);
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


-- =====================================================================
-- 2. HELPER FUNCTIONS
-- Every function pins search_path to '' and names everything in full,
-- so nobody can trick it by creating look-alike tables elsewhere.
-- "security definer" runs with the owner's rights; it is used only where
-- a function must read or write rows the caller cannot see directly.
-- =====================================================================

-- Keeps updated_at current on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- True when the signed-in user is an admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- True for an admin, or for a student who unlocked this course
-- AND has an active subscription that has started and not ended.
create or replace function public.has_course_access(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or (
        exists (
          select 1 from public.enrollments e
          where e.user_id = auth.uid()
            and e.course_id = p_course_id
            and e.full_access
        )
        and exists (
          select 1 from public.subscriptions s
          where s.user_id = auth.uid()
            and s.status = 'active'
            and s.starts_at <= now()
            and (s.ends_at is null or s.ends_at > now())
        )
      );
$$;

-- May this person (signed in or not) open this lesson's content?
-- Yes for an admin; otherwise the lesson and its course must be published
-- and the lesson must be a free preview (open to everyone, update 009) or
-- the signed-in user must have course access.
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

-- May the signed-in user see this quiz's questions?
-- A knowledge check follows its lesson; the final assessment needs course access.
create or replace function public.can_read_quiz(p_quiz_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or exists (
        select 1
        from public.quizzes q
        join public.courses c on c.id = q.course_id
        where q.id = p_quiz_id
          and c.status = 'published'
          and (
            (q.lesson_id is not null and public.can_read_lesson(q.lesson_id))
            or (q.lesson_id is null and auth.uid() is not null and public.has_course_access(q.course_id))
          )
      );
$$;

-- May the signed-in user download this file from the private bucket?
-- Only if it belongs to a resource they have access to.
create or replace function public.can_read_resource_file(p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or exists (
        select 1
        from public.resources r
        join public.courses c on c.id = r.course_id
        where r.file_path = p_path
          and c.status = 'published'
          and (
            (r.lesson_id is not null and public.can_read_lesson(r.lesson_id))
            or (r.lesson_id is null and auth.uid() is not null and public.has_course_access(r.course_id))
          )
      );
$$;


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


-- ---------------------------------------------------------------------
-- Student actions
-- ---------------------------------------------------------------------

-- Unlock a course with the student's current plan.
-- Basic unlocks 1 course, Pro 2, Premium all. Already unlocked = no change.
create or replace function public.unlock_course(p_course_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_limit  integer;
  v_plan   text;
  v_used   integer;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  if not exists (select 1 from public.courses where id = p_course_id and status = 'published') then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;

  -- one call at a time per student, so two tabs cannot both use the last slot
  perform 1 from public.profiles where id = v_uid for update;

  if exists (
    select 1 from public.enrollments
    where user_id = v_uid and course_id = p_course_id and full_access
  ) then
    return jsonb_build_object('course_id', p_course_id, 'full_access', true, 'already_unlocked', true);
  end if;

  select s.plan_id, p.course_limit
    into v_plan, v_limit
  from public.subscriptions s
  join public.plans p on p.id = s.plan_id
  where s.user_id = v_uid
    and s.status = 'active'
    and s.starts_at <= now()
    and (s.ends_at is null or s.ends_at > now())
  limit 1;

  if v_plan is null then
    raise exception 'no_active_plan' using errcode = '42501';
  end if;

  select count(*) into v_used
  from public.enrollments
  where user_id = v_uid and full_access;

  if v_limit is not null and v_used >= v_limit then
    raise exception 'course_limit_reached' using errcode = '42501',
      detail = format('Plan %s allows %s course(s).', v_plan, v_limit);
  end if;

  insert into public.enrollments (user_id, course_id, full_access)
  values (v_uid, p_course_id, true)
  on conflict (user_id, course_id) do update set full_access = true;

  return jsonb_build_object(
    'course_id', p_course_id,
    'full_access', true,
    'already_unlocked', false,
    'used', v_used + 1,
    'limit', v_limit
  );
end;
$$;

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

-- Issue the certificate for a finished course. Calling it again returns
-- the same certificate, so the serial and date never change.
create or replace function public.issue_certificate(p_course_id uuid)
returns public.certificates
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_cert      public.certificates;
  v_course    public.courses;
  v_name      text;
  v_final     uuid;
  v_words     text[];
  v_prefix    text;
  v_bytes     bytea;
  v_code      text;
  v_alphabet  constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';  -- no 0/O, 1/I
  v_try       integer := 0;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;

  select * into v_cert from public.certificates
  where user_id = v_uid and course_id = p_course_id;
  if found then
    if v_cert.revoked_at is not null then
      raise exception 'certificate_revoked' using errcode = '42501';
    end if;
    return v_cert;
  end if;

  select * into v_course from public.courses where id = p_course_id and status = 'published';
  if not found then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;
  if not v_course.has_certificate then
    raise exception 'course_has_no_certificate' using errcode = 'P0001';
  end if;

  if not public.has_course_access(p_course_id) then
    raise exception 'no_access' using errcode = '42501';
  end if;

  -- the current plan must include certificates (admins are exempt, for testing)
  if not public.is_admin() and not exists (
    select 1
    from public.subscriptions s
    join public.plans p on p.id = s.plan_id
    where s.user_id = v_uid
      and s.status = 'active'
      and s.starts_at <= now()
      and (s.ends_at is null or s.ends_at > now())
      and p.includes_certificate
  ) then
    raise exception 'plan_has_no_certificate' using errcode = '42501';
  end if;

  -- every published lesson complete
  if not exists (select 1 from public.lessons where course_id = p_course_id and status = 'published')
     or exists (
       select 1 from public.lessons l
       where l.course_id = p_course_id
         and l.status = 'published'
         and not exists (
           select 1 from public.lesson_progress lp
           where lp.user_id = v_uid and lp.lesson_id = l.id
         )
     ) then
    raise exception 'lessons_incomplete' using errcode = 'P0001';
  end if;

  -- final assessment passed, if it has any questions
  select q.id into v_final
  from public.quizzes q
  where q.course_id = p_course_id
    and q.kind = 'final_assessment'
    and exists (select 1 from public.quiz_questions qq where qq.quiz_id = q.id);

  if v_final is not null and not exists (
    select 1 from public.quiz_attempts a
    where a.user_id = v_uid and a.quiz_id = v_final and a.passed
  ) then
    raise exception 'assessment_not_passed' using errcode = 'P0001';
  end if;

  select nullif(btrim(full_name), '') into v_name from public.profiles where id = v_uid;
  if v_name is null then
    raise exception 'name_required' using errcode = 'P0001';
  end if;

  -- DSC-XX-XXXXXX: XX from the course slug, then 6 random characters
  v_words  := string_to_array(v_course.slug, '-');
  v_prefix := upper(left(v_words[1], 1) || coalesce(nullif(left(v_words[2], 1), ''), left(v_words[1], 2)));
  v_prefix := rpad(regexp_replace(v_prefix, '[^A-Z]', 'X', 'g'), 2, 'X');

  loop
    v_try   := v_try + 1;
    v_bytes := uuid_send(gen_random_uuid());     -- cryptographically random
    v_code  := '';
    for i in 0..5 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
    end loop;

    begin
      insert into public.certificates (user_id, course_id, serial, learner_name, course_title)
      values (v_uid, p_course_id, 'DSC-' || v_prefix || '-' || v_code, v_name, v_course.title)
      on conflict (user_id, course_id) do nothing
      returning * into v_cert;
      exit;
    exception when unique_violation then
      -- the serial was already taken (extremely rare): try another
      if v_try >= 5 then raise; end if;
    end;
  end loop;

  if v_cert.id is null then
    -- another request issued it at the same moment
    select * into v_cert from public.certificates where user_id = v_uid and course_id = p_course_id;
  end if;

  update public.enrollments
  set completed_at = coalesce(completed_at, now())
  where user_id = v_uid and course_id = p_course_id;

  return v_cert;
end;
$$;

-- Public certificate check for /verify/:serial. Returns only what is
-- printed on the certificate itself, and whether it is still valid.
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


-- my_learning_stats(): the student's numbers, streak, week and achievements.
-- Defined with the study plan and streak rewards (update 012), further down.


-- ---------------------------------------------------------------------
-- Admin actions. Each one checks is_admin() and records itself.
-- ---------------------------------------------------------------------

create or replace function public.admin_set_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if p_role not in ('student', 'admin') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;

  select role into v_old from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  -- never leave the site without an admin
  if v_old = 'admin' and p_role = 'student'
     and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'last_admin' using errcode = 'P0001';
  end if;

  update public.profiles set role = p_role where id = p_user_id;

  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'set_role', 'profiles', p_user_id::text,
          jsonb_build_object('from', v_old, 'to', p_role));
end;
$$;

-- Give a student a plan by hand (until a payment provider exists).
-- Any plan they already had is cancelled first. p_ends_at null = no end date.
create or replace function public.admin_grant_plan(p_user_id uuid, p_plan_id text, p_ends_at timestamptz default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id         uuid;
  v_cancelled  integer;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.plans where id = p_plan_id) then
    raise exception 'plan_not_found' using errcode = 'P0002';
  end if;
  if p_ends_at is not null and p_ends_at <= now() then
    raise exception 'end_date_in_past' using errcode = '22023';
  end if;

  update public.subscriptions
  set status = 'cancelled', ends_at = least(coalesce(ends_at, now()), now())
  where user_id = p_user_id and status = 'active';
  get diagnostics v_cancelled = row_count;

  insert into public.subscriptions (user_id, plan_id, status, starts_at, ends_at, source, granted_by)
  values (p_user_id, p_plan_id, 'active', now(), p_ends_at, 'manual', auth.uid())
  returning id into v_id;

  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'grant_plan', 'subscriptions', v_id::text,
          jsonb_build_object('user_id', p_user_id, 'plan_id', p_plan_id,
                             'ends_at', p_ends_at, 'cancelled_previous', v_cancelled));
  return v_id;
end;
$$;

create or replace function public.admin_revoke_plan(p_subscription_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub public.subscriptions;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;

  update public.subscriptions
  set status = 'cancelled', ends_at = least(coalesce(ends_at, now()), now())
  where id = p_subscription_id and status = 'active'
  returning * into v_sub;
  if not found then
    raise exception 'subscription_not_active' using errcode = 'P0002';
  end if;

  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'revoke_plan', 'subscriptions', p_subscription_id::text,
          jsonb_build_object('user_id', v_sub.user_id, 'plan_id', v_sub.plan_id));
end;
$$;

-- Open or close one course for one student by hand (full_access cannot
-- be written directly, not even by an admin, so it always goes through here).
create or replace function public.admin_set_course_access(p_user_id uuid, p_course_id uuid, p_full_access boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.courses where id = p_course_id) then
    raise exception 'course_not_found' using errcode = 'P0002';
  end if;

  insert into public.enrollments (user_id, course_id, full_access)
  values (p_user_id, p_course_id, p_full_access)
  on conflict (user_id, course_id) do update set full_access = excluded.full_access;

  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'set_course_access', 'enrollments', null,
          jsonb_build_object('user_id', p_user_id, 'course_id', p_course_id,
                             'full_access', p_full_access));
end;
$$;

-- Numbers for the admin overview. Read-only, so it is not written to the
-- audit log (it would add a row every time the dashboard opens).
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'students',        (select count(*) from public.profiles where role = 'student'),
    'admins',          (select count(*) from public.profiles where role = 'admin'),
    'active_plans',    (select count(*) from public.subscriptions
                        where status = 'active' and starts_at <= now()
                          and (ends_at is null or ends_at > now())),
    'enrollments',     (select count(*) from public.enrollments),
    'completions',     (select count(*) from public.enrollments where completed_at is not null),
    'certificates',    (select count(*) from public.certificates where revoked_at is null),
    'new_messages',    (select count(*) from public.contact_messages where status = 'new'),
    'signups_7_days',  (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'recent_signups',  (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
                          select id, full_name, email, track, created_at
                          from public.profiles
                          order by created_at desc
                          limit 5) x)
  );
end;
$$;


-- =====================================================================
-- 3. TRIGGERS
-- =====================================================================

-- New account -> new profile. The role is ALWAYS 'student' here: it is
-- never read from the sign-up data, because the person signing up controls
-- that data. Name and track are only labels, and are cleaned first.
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in step when someone changes their sign-in email.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = left(new.email, 320) where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- A resubmitted exercise gets a fresh submitted_at.
create or replace function public.touch_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.response is distinct from old.response then
    new.submitted_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists exercise_submissions_touch on public.exercise_submissions;
create trigger exercise_submissions_touch
  before update on public.exercise_submissions
  for each row execute function public.touch_submission();

-- updated_at on every table
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'plans', 'courses', 'modules', 'lessons', 'lesson_content',
    'resources', 'quizzes', 'quiz_questions', 'quiz_answer_keys', 'quiz_attempts',
    'exercises', 'exercise_solutions', 'exercise_submissions', 'payments',
    'subscriptions', 'enrollments', 'lesson_progress', 'certificates',
    'contact_messages', 'site_settings', 'admin_audit_log'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;


-- =====================================================================
-- 4. ROW LEVEL SECURITY
-- (select auth.uid()) and (select public.is_admin()) are wrapped in a
-- sub-select so Postgres works them out once per query, not once per row.
-- =====================================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'plans', 'courses', 'modules', 'lessons', 'lesson_content',
    'resources', 'quizzes', 'quiz_questions', 'quiz_answer_keys', 'quiz_attempts',
    'exercises', 'exercise_solutions', 'exercise_submissions', 'payments',
    'subscriptions', 'enrollments', 'lesson_progress', 'certificates',
    'contact_messages', 'site_settings', 'admin_audit_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Admins can read and write every table except the two that must stay
-- truthful: payments (written by the payment server) and the audit log.
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'plans', 'courses', 'modules', 'lessons', 'lesson_content',
    'resources', 'quizzes', 'quiz_questions', 'quiz_answer_keys', 'quiz_attempts',
    'exercises', 'exercise_solutions', 'exercise_submissions',
    'subscriptions', 'enrollments', 'lesson_progress', 'certificates',
    'contact_messages', 'site_settings'
  ] loop
    execute format('drop policy if exists "admin: full access" on public.%I', t);
    execute format(
      'create policy "admin: full access" on public.%I
         for all to authenticated
         using ((select public.is_admin()))
         with check ((select public.is_admin()))', t);
  end loop;
end;
$$;

drop policy if exists "admin: read" on public.payments;
create policy "admin: read" on public.payments
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "admin: read" on public.admin_audit_log;
create policy "admin: read" on public.admin_audit_log
  for select to authenticated using ((select public.is_admin()));

-- ---------------- public catalogue (signed out too) ----------------

drop policy if exists "public: read published courses" on public.courses;
create policy "public: read published courses" on public.courses
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public: read modules of published courses" on public.modules;
create policy "public: read modules of published courses" on public.modules
  for select to anon, authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'published'));

drop policy if exists "public: read published lesson titles" on public.lessons;
create policy "public: read published lesson titles" on public.lessons
  for select to anon, authenticated
  using (status = 'published'
         and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published'));

drop policy if exists "public: read resource titles" on public.resources;
create policy "public: read resource titles" on public.resources
  for select to anon, authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
         and (lesson_id is null
              or exists (select 1 from public.lessons l where l.id = lesson_id and l.status = 'published')));

drop policy if exists "public: read quiz titles" on public.quizzes;
create policy "public: read quiz titles" on public.quizzes
  for select to anon, authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
         and (lesson_id is null
              or exists (select 1 from public.lessons l where l.id = lesson_id and l.status = 'published')));

drop policy if exists "public: read active plans" on public.plans;
create policy "public: read active plans" on public.plans
  for select to anon, authenticated
  using (is_active);

drop policy if exists "public: read public settings" on public.site_settings;
create policy "public: read public settings" on public.site_settings
  for select to anon, authenticated
  using (is_public);

-- contact_messages: no insert policy on purpose. Visitors send messages
-- only through send_contact_message() (honeypot, checks, sending limits).
drop policy if exists "public: send a message" on public.contact_messages;

-- ---------------- protected lesson material ----------------

drop policy if exists "student: read content with access" on public.lesson_content;
create policy "student: read content with access" on public.lesson_content
  for select to authenticated
  using (public.can_read_lesson(lesson_id));

drop policy if exists "student: read questions with access" on public.quiz_questions;
create policy "student: read questions with access" on public.quiz_questions
  for select to authenticated
  using (public.can_read_quiz(quiz_id));

drop policy if exists "student: read exercises with access" on public.exercises;
create policy "student: read exercises with access" on public.exercises
  for select to authenticated
  using (public.can_read_lesson(lesson_id));

drop policy if exists "student: read solution after submitting" on public.exercise_solutions;
create policy "student: read solution after submitting" on public.exercise_solutions
  for select to authenticated
  using (
    exists (select 1 from public.exercise_submissions s
            where s.exercise_id = exercise_solutions.exercise_id
              and s.user_id = (select auth.uid()))
    and exists (select 1 from public.exercises e
                where e.id = exercise_solutions.exercise_id
                  and public.can_read_lesson(e.lesson_id))
  );

-- quiz_answer_keys: no student policy at all. Admin only.

-- ---------------- the student's own records ----------------

drop policy if exists "student: read own profile" on public.profiles;
create policy "student: read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "student: update own profile" on public.profiles;
create policy "student: update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "student: read own subscriptions" on public.subscriptions;
create policy "student: read own subscriptions" on public.subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: read own payments" on public.payments;
create policy "student: read own payments" on public.payments
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: read own enrollments" on public.enrollments;
create policy "student: read own enrollments" on public.enrollments
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Anyone signed in may start a published course (needed to open its
-- preview lesson). Unlocking the paid part is unlock_course's job.
drop policy if exists "student: enrol self" on public.enrollments;
create policy "student: enrol self" on public.enrollments
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published'));

drop policy if exists "student: update own resume point" on public.enrollments;
create policy "student: update own resume point" on public.enrollments
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "student: read own progress" on public.lesson_progress;
create policy "student: read own progress" on public.lesson_progress
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: complete a lesson" on public.lesson_progress;
create policy "student: complete a lesson" on public.lesson_progress
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_read_lesson(lesson_id));

drop policy if exists "student: un-complete a lesson" on public.lesson_progress;
create policy "student: un-complete a lesson" on public.lesson_progress
  for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: read own attempts" on public.quiz_attempts;
create policy "student: read own attempts" on public.quiz_attempts
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: read own submissions" on public.exercise_submissions;
create policy "student: read own submissions" on public.exercise_submissions
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "student: submit an exercise" on public.exercise_submissions;
create policy "student: submit an exercise" on public.exercise_submissions
  for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.exercises e
                          where e.id = exercise_id and public.can_read_lesson(e.lesson_id)));

drop policy if exists "student: edit own submission" on public.exercise_submissions;
create policy "student: edit own submission" on public.exercise_submissions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.exercises e
                          where e.id = exercise_id and public.can_read_lesson(e.lesson_id)));

drop policy if exists "student: read own certificates" on public.certificates;
create policy "student: read own certificates" on public.certificates
  for select to authenticated
  using (user_id = (select auth.uid()));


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

-- END ADMIN ANALYTICS

-- BEGIN CONTACT FORM
-- Which connection sent a message, as a one-way fingerprint (never the
-- address itself), so one sender can be slowed down.
alter table public.contact_messages
  add column if not exists sender_hash text not null default ''
  check (char_length(sender_hash) <= 64);

create index if not exists contact_messages_email_idx  on public.contact_messages (lower(email), created_at desc);
create index if not exists contact_messages_sender_idx on public.contact_messages (sender_hash, created_at desc);
create index if not exists contact_messages_recent_idx on public.contact_messages (created_at desc);

-- The only way in for the Contact page. Returns 'sent'.
create or replace function public.send_contact_message(
  p_name    text,
  p_email   text,
  p_topic   text,
  p_message text,
  p_website text default ''
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_name    text := btrim(coalesce(p_name, ''));
  v_email   text := lower(btrim(coalesce(p_email, '')));
  v_topic   text := coalesce(nullif(btrim(p_topic), ''), 'general');
  v_message text := btrim(coalesce(p_message, ''));
  v_headers json;
  v_ip      text := '';
  v_sender  text := '';
begin
  -- honeypot: people never see this field, so only bots fill it in
  if btrim(coalesce(p_website, '')) <> '' then
    return 'sent';
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 120 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if char_length(v_email) > 320 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if char_length(v_message) < 2 or char_length(v_message) > 5000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  if v_topic not in ('general', 'organisations', 'account') then
    v_topic := 'general';
  end if;

  -- the visitor's connection, as Supabase passes it on (absent in tests)
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::json;
    v_ip := btrim(split_part(coalesce(v_headers ->> 'x-forwarded-for', v_headers ->> 'x-real-ip', ''), ',', 1));
  exception when others then
    v_ip := '';
  end;
  if v_ip <> '' then
    v_sender := md5('discoursia-contact:' || v_ip);
  end if;

  if (select count(*) from public.contact_messages
      where lower(email) = v_email and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.contact_messages
      where lower(email) = v_email and created_at > now() - interval '1 day') >= 6
     or (v_sender <> '' and (select count(*) from public.contact_messages
      where sender_hash = v_sender and created_at > now() - interval '1 hour') >= 5)
     or (select count(*) from public.contact_messages
      where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too_many_messages' using errcode = '54000';
  end if;

  insert into public.contact_messages (name, email, topic, message, status, sender_hash)
  values (v_name, v_email, v_topic, v_message, 'new', v_sender);
  return 'sent';
end;
$$;
-- END CONTACT FORM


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
-- Student help messages (update 011): threads and replies, apart from
-- contact_messages. Students write only through send_support_message.
-- ---------------------------------------------------------------------

-- BEGIN STUDENT HELP
create table if not exists public.support_threads (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  topic            text not null default 'other'
                   check (topic in ('account', 'plan', 'lesson', 'certificate', 'other')),
  lesson_id        uuid references public.lessons (id) on delete set null,
  subject          text not null default '' check (char_length(subject) <= 140),
  status           text not null default 'sent' check (status in ('sent', 'answered', 'closed')),
  last_message_at  timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists public.support_messages (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references public.support_threads (id) on delete cascade,
  author      text not null check (author in ('student', 'team')),
  body        text not null check (char_length(body) between 1 and 4000),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);

create index if not exists support_threads_user_idx    on public.support_threads (user_id, last_message_at desc);
create index if not exists support_threads_status_idx  on public.support_threads (status, last_message_at desc);
create index if not exists support_threads_lesson_idx  on public.support_threads (lesson_id);
create index if not exists support_messages_thread_idx on public.support_messages (thread_id, created_at);
create index if not exists support_messages_unread_idx on public.support_messages (thread_id) where author = 'team' and read_at is null;
create index if not exists support_messages_recent_idx on public.support_messages (created_at desc) where author = 'student';

alter table public.support_threads  enable row level security;
alter table public.support_messages enable row level security;

drop trigger if exists set_updated_at on public.support_threads;
create trigger set_updated_at before update on public.support_threads
  for each row execute function public.set_updated_at();

-- threads: the student reads their own; admins read and delete all
drop policy if exists "student: read own threads" on public.support_threads;
create policy "student: read own threads" on public.support_threads
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admin: read" on public.support_threads;
create policy "admin: read" on public.support_threads
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "admin: delete" on public.support_threads;
create policy "admin: delete" on public.support_threads
  for delete to authenticated
  using ((select public.is_admin()));

-- messages: the student reads those in their own threads; admins read all
drop policy if exists "student: read own messages" on public.support_messages;
create policy "student: read own messages" on public.support_messages
  for select to authenticated
  using (exists (
    select 1 from public.support_threads t
    where t.id = thread_id and t.user_id = (select auth.uid())
  ));

drop policy if exists "admin: read" on public.support_messages;
create policy "admin: read" on public.support_messages
  for select to authenticated
  using ((select public.is_admin()));

-- A student sends a message: a new thread (topic, optional lesson), or a
-- follow-up in one of their own threads that is not closed. Returns the
-- thread id. Limits: 5 messages an hour and 20 a day per student, and
-- 300 an hour for the whole site, so a flood cannot fill the inbox.
create or replace function public.send_support_message(
  p_topic      text,
  p_body       text,
  p_lesson_id  uuid default null,
  p_thread_id  uuid default null
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_body    text := btrim(coalesce(p_body, ''));
  v_topic   text := coalesce(nullif(btrim(p_topic), ''), 'other');
  v_lesson  uuid;
  v_thread  uuid;
  v_subject text;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  if char_length(v_body) < 2 or char_length(v_body) > 4000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;

  if (select count(*) from public.support_messages m
        join public.support_threads t on t.id = m.thread_id
       where t.user_id = v_uid and m.author = 'student'
         and m.created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.support_messages m
        join public.support_threads t on t.id = m.thread_id
       where t.user_id = v_uid and m.author = 'student'
         and m.created_at > now() - interval '1 day') >= 20
     or (select count(*) from public.support_messages
       where author = 'student' and created_at > now() - interval '1 hour') >= 300 then
    raise exception 'too_many_messages' using errcode = '54000';
  end if;

  if p_thread_id is not null then
    -- a follow-up: only in the student's own thread, and not a closed one
    select id into v_thread from public.support_threads
     where id = p_thread_id and user_id = v_uid and status <> 'closed'
     for update;
    if v_thread is null then
      raise exception 'thread_not_found' using errcode = 'P0002';
    end if;
    insert into public.support_messages (thread_id, author, body) values (v_thread, 'student', v_body);
    update public.support_threads
       set status = 'sent', last_message_at = now()
     where id = v_thread;
    return v_thread;
  end if;

  if v_topic not in ('account', 'plan', 'lesson', 'certificate', 'other') then
    v_topic := 'other';
  end if;
  if p_lesson_id is not null then
    select id into v_lesson from public.lessons where id = p_lesson_id;
  end if;
  v_subject := left(btrim(split_part(v_body, E'\n', 1)), 140);

  insert into public.support_threads (user_id, topic, lesson_id, subject, status, last_message_at)
  values (v_uid, v_topic, v_lesson, v_subject, 'sent', now())
  returning id into v_thread;
  insert into public.support_messages (thread_id, author, body) values (v_thread, 'student', v_body);
  return v_thread;
end;
$$;

-- The student has seen the team's replies (in one thread, or in all of
-- their threads when no thread is given). Returns how many were marked.
create or replace function public.mark_support_read(p_thread_id uuid default null)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_n   integer;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  update public.support_messages m
     set read_at = now()
    from public.support_threads t
   where t.id = m.thread_id
     and t.user_id = v_uid
     and (p_thread_id is null or t.id = p_thread_id)
     and m.author = 'team'
     and m.read_at is null;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- An admin replies. The message is signed by the team only; who wrote it
-- is kept in the audit log, which students cannot read.
create or replace function public.admin_reply_support(p_thread_id uuid, p_body text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_body   text := btrim(coalesce(p_body, ''));
  v_thread uuid;
  v_id     uuid;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if char_length(v_body) < 1 or char_length(v_body) > 4000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  select id into v_thread from public.support_threads where id = p_thread_id for update;
  if v_thread is null then
    raise exception 'thread_not_found' using errcode = 'P0002';
  end if;
  insert into public.support_messages (thread_id, author, body)
  values (v_thread, 'team', v_body)
  returning id into v_id;
  update public.support_threads
     set status = 'answered', last_message_at = now()
   where id = v_thread;
  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'reply_support', 'support_threads', v_thread::text,
          jsonb_build_object('message_id', v_id));
  return v_id;
end;
$$;

-- An admin closes a thread, opens it again ('sent') or marks it answered.
create or replace function public.admin_set_support_status(p_thread_id uuid, p_status text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if p_status not in ('sent', 'answered', 'closed') then
    raise exception 'invalid_status' using errcode = '22023';
  end if;
  update public.support_threads set status = p_status where id = p_thread_id;
  if not found then
    raise exception 'thread_not_found' using errcode = 'P0002';
  end if;
  insert into public.admin_audit_log (actor_id, action, table_name, row_id, details)
  values (auth.uid(), 'support_status', 'support_threads', p_thread_id::text,
          jsonb_build_object('status', p_status));
end;
$$;
-- END STUDENT HELP

-- ---------------------------------------------------------------------
-- Study plan, daily goal and streak rewards (update 012). Rules are at the
-- top of supabase/updates/012-study-plan.sql. Plans are written only by
-- set_study_plan / start_study_plan / restart_study_plan; streak, freezes
-- and badges are worked out on read and never stored.
-- ---------------------------------------------------------------------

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

-- ---------------------------------------------------------------------
-- Groups with weekly milestones (update 013). Rules are at the top of
-- supabase/updates/013-groups.sql. Students join, move, leave and hide
-- themselves only through the functions; the weekly board gives first
-- name + initial and step counts only.
-- ---------------------------------------------------------------------

-- BEGIN GROUPS
create table if not exists public.course_groups (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 120),
  name_ar     text not null default '' check (char_length(name_ar) <= 120),
  starts_on   date not null check (extract(dow from starts_on) = 0),
  join_mode   text not null default 'open' check (join_mode in ('open', 'code')),
  status      text not null default 'open' check (status in ('open', 'closed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, course_id)            -- lets a membership prove its course
);
create index if not exists course_groups_course_idx on public.course_groups (course_id, starts_on);

create table if not exists public.group_invite_codes (
  group_id    uuid primary key references public.course_groups (id) on delete cascade,
  code        text not null unique check (code ~ '^[A-Z0-9]{8}$'),
  created_at  timestamptz not null default now()
);

create table if not exists public.group_milestones (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.course_groups (id) on delete cascade,
  week        smallint not null check (week between 1 and 52),
  title       text not null check (char_length(btrim(title)) between 1 and 200),
  title_ar    text not null default '' check (char_length(title_ar) <= 200),
  module_id   uuid references public.modules (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (group_id, week)
);

create table if not exists public.group_members (
  group_id           uuid not null,
  user_id            uuid not null references public.profiles (id) on delete cascade,
  course_id          uuid not null,
  joined_at          timestamptz not null default now(),
  hidden_from_board  boolean not null default false,
  primary key (group_id, user_id),
  unique (user_id, course_id),      -- one group per course per student
  foreign key (group_id, course_id) references public.course_groups (id, course_id)
    on delete cascade on update cascade
);
create index if not exists group_members_user_idx on public.group_members (user_id);

alter table public.course_groups      enable row level security;
alter table public.group_invite_codes enable row level security;
alter table public.group_milestones   enable row level security;
alter table public.group_members      enable row level security;

drop trigger if exists set_updated_at on public.course_groups;
create trigger set_updated_at before update on public.course_groups
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.group_milestones;
create trigger set_updated_at before update on public.group_milestones
  for each row execute function public.set_updated_at();

-- memberships: a student reads only their own row
drop policy if exists "student: read own membership" on public.group_members;
create policy "student: read own membership" on public.group_members
  for select to authenticated
  using (user_id = (select auth.uid()));

-- groups: open groups of published courses, and the student's own group
drop policy if exists "student: read open and own groups" on public.course_groups;
create policy "student: read open and own groups" on public.course_groups
  for select to authenticated
  using (
    (status = 'open' and join_mode = 'open'
     and exists (select 1 from public.courses c where c.id = course_groups.course_id and c.status = 'published'))
    or exists (select 1 from public.group_members m
               where m.group_id = course_groups.id and m.user_id = (select auth.uid()))
  );

-- milestones: of the groups the student can see
drop policy if exists "student: read milestones of visible groups" on public.group_milestones;
create policy "student: read milestones of visible groups" on public.group_milestones
  for select to authenticated
  using (exists (select 1 from public.course_groups g where g.id = group_milestones.group_id));

-- admins: everything (codes are written only by admin_new_group_code)
do $$
declare
  t text;
begin
  foreach t in array array['course_groups', 'group_milestones', 'group_members', 'group_invite_codes'] loop
    execute format('drop policy if exists "admin: full access" on public.%I', t);
    execute format(
      'create policy "admin: full access" on public.%I
         for all to authenticated
         using ((select public.is_admin()))
         with check ((select public.is_admin()))', t);
  end loop;
end;
$$;

-- The group week on a day: 0 before the start, then 1, 2, ... Internal.
create or replace function public.group_week(p_starts date, p_today date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when p_today < p_starts then 0 else (p_today - p_starts) / 7 + 1 end;
$$;

-- "Sara K." from a full name; Arabic family names drop "ال" before the
-- initial ("محمد الأحمد" -> "محمد أ."). Null when there is no name. Internal.
create or replace function public.board_name(p_full_name text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_parts text[];
  v_last  text;
begin
  v_parts := regexp_split_to_array(btrim(coalesce(p_full_name, '')), '\s+');
  if v_parts is null or cardinality(v_parts) = 0 or v_parts[1] = '' then
    return null;
  end if;
  if cardinality(v_parts) = 1 then
    return left(v_parts[1], 40);
  end if;
  v_last := v_parts[cardinality(v_parts)];
  if v_last like 'ال%' and char_length(v_last) > 2 then
    v_last := substr(v_last, 3);
  end if;
  return left(v_parts[1], 40) || ' ' || upper(left(v_last, 1)) || '.';
end;
$$;

-- Has the student reached a milestone? True when every published lesson
-- of its module is completed; null when the milestone has no module (or
-- the module has no published lesson). Internal.
create or replace function public.milestone_reached(p_uid uuid, p_module uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_module is null then null
    when not exists (select 1 from public.lessons l where l.module_id = p_module and l.status = 'published') then null
    else not exists (
      select 1 from public.lessons l
       where l.module_id = p_module and l.status = 'published'
         and not exists (select 1 from public.lesson_progress lp where lp.user_id = p_uid and lp.lesson_id = l.id))
  end;
$$;

-- Steps a student did in one course during one Kuwait week (Sunday to
-- Saturday, up to p_today). Internal.
create or replace function public.group_week_steps(p_uid uuid, p_course uuid, p_today date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
    from public.done_steps(p_uid) d
   where d.course_id = p_course
     and d.day >= p_today - extract(dow from p_today)::integer
     and d.day <= p_today;
$$;

-- One group as a student sees it on a day: name, start, week, days left,
-- this week's and every milestone. Never the invite code. Internal.
create or replace function public.group_summary(p_group uuid, p_uid uuid, p_today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_group  public.course_groups;
  v_week   integer;
  v_last   integer;
  v_ms     jsonb;
  v_this   jsonb;
  v_next   jsonb;
  v_member public.group_members;
begin
  select * into v_group from public.course_groups g where g.id = p_group;
  if not found then
    return null;
  end if;
  v_week := public.group_week(v_group.starts_on, p_today);
  select coalesce(max(m.week), 0) into v_last from public.group_milestones m where m.group_id = p_group;
  select * into v_member from public.group_members gm where gm.group_id = p_group and gm.user_id = p_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
           'week', m.week,
           'title', m.title,
           'title_ar', m.title_ar,
           'module_id', m.module_id,
           'starts_on', v_group.starts_on + (m.week - 1) * 7,
           'ends_on', v_group.starts_on + m.week * 7 - 1,
           'reached', case when v_member.user_id is null then null else public.milestone_reached(p_uid, m.module_id) end
         ) order by m.week), '[]'::jsonb)
    into v_ms
    from public.group_milestones m where m.group_id = p_group;

  select x into v_this from jsonb_array_elements(v_ms) x where (x ->> 'week')::integer = v_week;
  select x into v_next from jsonb_array_elements(v_ms) x where (x ->> 'week')::integer > greatest(v_week, 0)
   order by (x ->> 'week')::integer limit 1;

  return jsonb_build_object(
    'id',          v_group.id,
    'course_id',   v_group.course_id,
    'name',        v_group.name,
    'name_ar',     v_group.name_ar,
    'starts_on',   v_group.starts_on,
    'join_mode',   v_group.join_mode,
    'status',      v_group.status,
    'today',       p_today,
    'week',        v_week,
    'weeks',       v_last,
    'started',     v_week > 0,
    'finished',    v_last > 0 and v_week > v_last,
    'starts_in',   greatest(0, v_group.starts_on - p_today),
    'days_left',   case when v_week > 0 then v_group.starts_on + v_week * 7 - p_today else null end,
    'milestone',   v_this,
    'next',        v_next,
    'milestones',  v_ms,
    'member',      v_member.user_id is not null,
    'joined_at',   v_member.joined_at,
    'hidden',      coalesce(v_member.hidden_from_board, false),
    'steps_this_week', case when v_member.user_id is null then null
                            else public.group_week_steps(p_uid, v_group.course_id, p_today) end
  );
end;
$$;

-- Can the signed-in student join this group now? Open, of a published
-- course (admins may also use hidden courses), and either open to all or
-- reached through its code.
create or replace function public.group_from_choice(p_group uuid, p_code text)
returns public.course_groups
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_group public.course_groups;
  v_code  text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if v_code <> '' then
    select g.* into v_group
      from public.group_invite_codes c
      join public.course_groups g on g.id = c.group_id
     where c.code = v_code;
    if not found then
      raise exception 'code_not_found' using errcode = 'P0002';
    end if;
  elsif p_group is not null then
    select g.* into v_group from public.course_groups g where g.id = p_group;
    if not found or v_group.join_mode <> 'open' then
      raise exception 'group_not_found' using errcode = 'P0002';
    end if;
  else
    raise exception 'group_not_found' using errcode = 'P0002';
  end if;
  if v_group.status <> 'open' then
    raise exception 'group_closed' using errcode = '22023';
  end if;
  if not exists (select 1 from public.courses c where c.id = v_group.course_id
                 and (c.status = 'published' or public.is_admin())) then
    raise exception 'group_not_found' using errcode = 'P0002';
  end if;
  return v_group;
end;
$$;

-- The signed-in student's groups (one per course), as on My learning.
create or replace function public.my_groups()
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
    select jsonb_agg(public.group_summary(m.group_id, v_uid, v_today) order by m.joined_at)
      from public.group_members m
     where m.user_id = v_uid
  ), '[]'::jsonb);
end;
$$;

-- One course's group page: the student's group (or null) and the open
-- groups they could join or move to (later ones are marked).
create or replace function public.my_course_group(p_course uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
  v_mine  public.course_groups;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  select g.* into v_mine
    from public.group_members m join public.course_groups g on g.id = m.group_id
   where m.user_id = v_uid and m.course_id = p_course;

  return jsonb_build_object(
    'mine', case when v_mine.id is null then null else public.group_summary(v_mine.id, v_uid, v_today) end,
    'open', coalesce((
      select jsonb_agg(public.group_summary(g.id, v_uid, v_today)
                       || jsonb_build_object('later', v_mine.id is null or g.starts_on > v_mine.starts_on)
                       order by g.starts_on, g.name)
        from public.course_groups g
        join public.courses c on c.id = g.course_id and (c.status = 'published' or public.is_admin())
       where g.course_id = p_course and g.status = 'open' and g.join_mode = 'open'
         and (v_mine.id is null or g.id <> v_mine.id)
    ), '[]'::jsonb)
  );
end;
$$;

-- Join a group: an open group by its id, or any group by its invite code.
-- One group per course: a student already in another group of the course
-- moves with move_group instead.
create or replace function public.join_group(p_group uuid default null, p_code text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
  v_group public.course_groups;
  v_now   uuid;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  v_group := public.group_from_choice(p_group, p_code);
  select m.group_id into v_now from public.group_members m
   where m.user_id = v_uid and m.course_id = v_group.course_id;
  if v_now = v_group.id then
    return public.group_summary(v_group.id, v_uid, v_today);
  elsif v_now is not null then
    raise exception 'already_in_group' using errcode = '23505';
  end if;
  insert into public.group_members (group_id, user_id, course_id)
  values (v_group.id, v_uid, v_group.course_id);
  return public.group_summary(v_group.id, v_uid, v_today);
end;
$$;

-- Move to a later group of the same course (open, or by its code). Work is
-- per student, never per group, so nothing is lost; the board choice stays.
create or replace function public.move_group(p_group uuid default null, p_code text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kuwait')::date;
  v_group public.course_groups;
  v_now   public.course_groups;
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  v_group := public.group_from_choice(p_group, p_code);
  select g.* into v_now
    from public.group_members m join public.course_groups g on g.id = m.group_id
   where m.user_id = v_uid and m.course_id = v_group.course_id;
  if v_now.id is null then
    raise exception 'not_a_member' using errcode = 'P0002';
  end if;
  if v_now.id = v_group.id then
    return public.group_summary(v_group.id, v_uid, v_today);
  end if;
  if v_group.starts_on <= v_now.starts_on then
    raise exception 'not_a_later_group' using errcode = '22023';
  end if;
  update public.group_members
     set group_id = v_group.id, joined_at = now()
   where user_id = v_uid and group_id = v_now.id;
  return public.group_summary(v_group.id, v_uid, v_today);
end;
$$;

-- Leave the group of a course. Progress is the student's own and stays.
create or replace function public.leave_group(p_course uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  delete from public.group_members where user_id = v_uid and course_id = p_course;
  return found;
end;
$$;

-- Show or hide yourself on your group's board.
create or replace function public.set_board_visibility(p_group uuid, p_hidden boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  update public.group_members set hidden_from_board = coalesce(p_hidden, false)
   where user_id = v_uid and group_id = p_group;
  if not found then
    raise exception 'not_a_member' using errcode = 'P0002';
  end if;
  return coalesce(p_hidden, false);
end;
$$;

-- The weekly board on a day. Internal (group_board passes today).
-- Rows: first name + initial (null = "A learner"), steps this Kuwait week,
-- a shared rank for ties, "me" for the caller's own row. Hidden members are
-- left out, except the caller's own row (marked hidden).
create or replace function public.group_board_on(p_group uuid, p_uid uuid, p_today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_group public.course_groups;
  v_rows  jsonb;
begin
  select * into v_group from public.course_groups g where g.id = p_group;
  if not found then
    raise exception 'not_a_member' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'name', b.name, 'steps', b.steps, 'rank', b.rank, 'me', b.me, 'hidden', b.hidden
         ) order by b.rank, b.me desc, b.joined_at), '[]'::jsonb)
    into v_rows
  from (
    select s.*, rank() over (order by s.steps desc) as rank
    from (
      select public.board_name(p.full_name) as name,
             public.group_week_steps(m.user_id, v_group.course_id, p_today) as steps,
             m.user_id = p_uid as me,
             m.hidden_from_board as hidden,
             m.joined_at
        from public.group_members m
        join public.profiles p on p.id = m.user_id
       where m.group_id = p_group
         and (not m.hidden_from_board or m.user_id = p_uid)
    ) s
  ) b;

  return jsonb_build_object(
    'week_start', p_today - extract(dow from p_today)::integer,
    'week_end',   p_today - extract(dow from p_today)::integer + 6,
    'rows',       v_rows
  );
end;
$$;

-- The weekly board, for members of the group and admins only.
create or replace function public.group_board(p_group uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  if not public.is_admin()
     and not exists (select 1 from public.group_members m where m.group_id = p_group and m.user_id = v_uid) then
    raise exception 'not_a_member' using errcode = '42501';
  end if;
  return public.group_board_on(p_group, v_uid, (now() at time zone 'Asia/Kuwait')::date);
end;
$$;

-- A new readable invite code for a group (8 letters and digits, no 0/O,
-- 1/I/L), replacing the old one. Admins only.
create or replace function public.admin_new_group_code(p_group uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes    bytea;
  v_code     text;
  i          integer;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  if not exists (select 1 from public.course_groups g where g.id = p_group) then
    raise exception 'group_not_found' using errcode = 'P0002';
  end if;
  loop
    v_bytes := uuid_send(gen_random_uuid());
    v_code := '';
    for i in 0..7 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % char_length(v_alphabet)) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.group_invite_codes c where c.code = v_code);
  end loop;
  insert into public.group_invite_codes (group_id, code) values (p_group, v_code)
  on conflict (group_id) do update set code = excluded.code, created_at = now();
  return v_code;
end;
$$;

-- Every member's progress in one group, for admins: name, email, when they
-- joined, hidden or not, steps this week and in all, this week's milestone
-- reached. Plus the board summary.
create or replace function public.admin_group_progress(p_group uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_today  date := (now() at time zone 'Asia/Kuwait')::date;
  v_group  public.course_groups;
  v_week   integer;
  v_module uuid;
  v_has    boolean;
  v_rows   jsonb;
begin
  if not public.is_admin() then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  select * into v_group from public.course_groups g where g.id = p_group;
  if not found then
    raise exception 'group_not_found' using errcode = 'P0002';
  end if;
  v_week := public.group_week(v_group.starts_on, v_today);
  select m.module_id, true into v_module, v_has from public.group_milestones m
   where m.group_id = p_group and m.week = v_week;

  select coalesce(jsonb_agg(x order by (x ->> 'steps_week')::integer desc, x ->> 'name'), '[]'::jsonb) into v_rows
  from (
    select jsonb_build_object(
      'user_id',    m.user_id,
      'name',       p.full_name,
      'email',      p.email,
      'joined_at',  m.joined_at,
      'hidden',     m.hidden_from_board,
      'steps_week', public.group_week_steps(m.user_id, v_group.course_id, v_today),
      'steps_done', (select count(*) from public.done_steps(m.user_id) d where d.course_id = v_group.course_id),
      'reached',    case when coalesce(v_has, false) then public.milestone_reached(m.user_id, v_module) else null end
    ) as x
      from public.group_members m
      join public.profiles p on p.id = m.user_id
     where m.group_id = p_group
  ) rows;

  return jsonb_build_object(
    'week',        v_week,
    'steps_total', public.course_step_total(v_group.course_id),
    'members',     jsonb_array_length(v_rows),
    'steps_week',  coalesce((select sum((r ->> 'steps_week')::integer) from jsonb_array_elements(v_rows) r), 0),
    'reached',     (select count(*) from jsonb_array_elements(v_rows) r where (r ->> 'reached')::boolean),
    'has_milestone', coalesce(v_has, false),
    'has_module',  v_module is not null,
    'rows',        v_rows
  );
end;
$$;
-- END GROUPS

-- =====================================================================
-- 5. PRIVILEGES
-- RLS decides WHICH ROWS; these grants decide WHICH TABLES AND COLUMNS.
-- Everything is taken away first, then given back one piece at a time.
-- Column grants are what stop a student from writing role, email or
-- full_access, even on their own row. (They bind admins too: an admin
-- changes those through admin_set_role and admin_set_course_access.)
-- =====================================================================

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

-- signed out
grant select on public.courses, public.modules, public.lessons, public.resources,
                public.quizzes, public.plans, public.site_settings
  to anon;
-- signed out: the free preview lesson's material (RLS lets only preview
-- lessons of published courses through; answer keys are never granted)
grant select on public.lesson_content, public.quiz_questions, public.exercises,
                public.exercise_solutions
  to anon;

-- signed in: read everything (RLS filters the rows)
grant select on all tables in schema public to authenticated;

-- signed in: content and business tables (RLS lets only admins through)
grant insert, update, delete on
  public.courses, public.modules, public.lessons, public.lesson_content,
  public.resources, public.quizzes, public.quiz_questions, public.quiz_answer_keys,
  public.exercises, public.exercise_solutions, public.plans, public.site_settings,
  public.subscriptions, public.certificates
  to authenticated;
grant delete on public.quiz_attempts, public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;
-- student help: read through RLS, written only through the functions; admins may delete a thread
grant delete on public.support_threads to authenticated;
-- study plans: read through RLS, written only through set_study_plan / start_study_plan / restart_study_plan
-- groups: admins write groups and milestones (RLS); students only through join_group,
-- move_group, leave_group, set_board_visibility; invite codes only through admin_new_group_code
grant insert, update, delete on public.course_groups, public.group_milestones to authenticated;
grant delete on public.group_members to authenticated;

-- signed in: the student's own records, column by column
grant update (full_name, phone, track, weekly_goal, language, study_goal, study_days) on public.profiles to authenticated;
grant insert (user_id, course_id, last_lesson_id, last_step) on public.enrollments to authenticated;
grant update (last_lesson_id, last_step)      on public.enrollments          to authenticated;
grant delete                                  on public.enrollments          to authenticated;
grant insert (user_id, lesson_id)             on public.lesson_progress      to authenticated;
grant delete                                  on public.lesson_progress      to authenticated;
grant insert (user_id, exercise_id, response) on public.exercise_submissions to authenticated;
grant update (response)                       on public.exercise_submissions to authenticated;
grant delete                                  on public.exercise_submissions to authenticated;
grant insert (user_id, lesson_id, body)       on public.lesson_notes         to authenticated;
grant update (body)                           on public.lesson_notes         to authenticated;
grant delete                                  on public.lesson_notes         to authenticated;

-- functions used inside policies must be callable by whoever the policy checks
grant execute on function public.is_admin()                    to anon, authenticated;
grant execute on function public.has_course_access(uuid)       to anon, authenticated;
grant execute on function public.can_read_lesson(uuid)         to anon, authenticated;
grant execute on function public.can_read_quiz(uuid)           to anon, authenticated;
grant execute on function public.can_read_resource_file(text)  to anon, authenticated;
grant execute on function public.verify_certificate(text)      to anon, authenticated;
grant execute on function public.catalog_extras()              to anon, authenticated;
grant execute on function public.send_contact_message(text, text, text, text, text) to anon, authenticated;
grant execute on function public.my_learning_stats()           to authenticated;
grant execute on function public.admin_analytics(text)       to authenticated;
grant execute on function public.record_lesson_view(uuid)      to authenticated;
grant execute on function public.check_knowledge_answer(uuid, integer) to authenticated;
grant execute on function public.check_preview_answer(uuid, integer)   to anon, authenticated;
grant execute on function public.send_support_message(text, text, uuid, uuid) to authenticated;
grant execute on function public.mark_support_read(uuid)        to authenticated;
grant execute on function public.admin_reply_support(uuid, text) to authenticated;
grant execute on function public.admin_set_support_status(uuid, text) to authenticated;
grant execute on function public.my_study_plans()               to authenticated;
grant execute on function public.set_study_plan(uuid, integer[], integer) to authenticated;
grant execute on function public.start_study_plan(uuid)         to authenticated;
grant execute on function public.restart_study_plan(uuid)       to authenticated;
-- done_steps, course_step_total, study_plan_status and learning_streak are
-- for the database only: no grant (nobody can call them to award anything)
grant execute on function public.my_groups()                    to authenticated;
grant execute on function public.my_course_group(uuid)          to authenticated;
grant execute on function public.join_group(uuid, text)         to authenticated;
grant execute on function public.move_group(uuid, text)         to authenticated;
grant execute on function public.leave_group(uuid)              to authenticated;
grant execute on function public.set_board_visibility(uuid, boolean) to authenticated;
grant execute on function public.group_board(uuid)              to authenticated;
grant execute on function public.admin_new_group_code(uuid)     to authenticated;
grant execute on function public.admin_group_progress(uuid)     to authenticated;
-- group_week, board_name, milestone_reached, group_week_steps, group_summary,
-- group_from_choice and group_board_on are for the database only: no grant

grant execute on function public.unlock_course(uuid)           to authenticated;
grant execute on function public.submit_quiz(uuid, jsonb)      to authenticated;
grant execute on function public.issue_certificate(uuid)       to authenticated;
grant execute on function public.admin_set_role(uuid, text)    to authenticated;
grant execute on function public.admin_grant_plan(uuid, text, timestamptz) to authenticated;
grant execute on function public.admin_revoke_plan(uuid)       to authenticated;
grant execute on function public.admin_set_course_access(uuid, uuid, boolean) to authenticated;
grant execute on function public.admin_stats()                 to authenticated;


-- =====================================================================
-- 6. STORAGE
-- course-media: covers and images, anyone can view, admins upload.
-- course-files: workbooks and worksheets, private. A signed-in student can
-- download a file only if a resource row points at it and they have access
-- to that resource's lesson or course.
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('course-media', 'course-media', true),
       ('course-files', 'course-files', false)
on conflict (id) do nothing;

drop policy if exists "course-media: anyone can view" on storage.objects;
create policy "course-media: anyone can view" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'course-media');

drop policy if exists "course-files: students with access can download" on storage.objects;
create policy "course-files: students with access can download" on storage.objects
  for select to authenticated
  using (bucket_id = 'course-files' and public.can_read_resource_file(name));

drop policy if exists "course storage: admins upload" on storage.objects;
create policy "course storage: admins upload" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('course-media', 'course-files') and public.is_admin());

drop policy if exists "course storage: admins update" on storage.objects;
create policy "course storage: admins update" on storage.objects
  for update to authenticated
  using (bucket_id in ('course-media', 'course-files') and public.is_admin())
  with check (bucket_id in ('course-media', 'course-files') and public.is_admin());

drop policy if exists "course storage: admins delete" on storage.objects;
create policy "course storage: admins delete" on storage.objects
  for delete to authenticated
  using (bucket_id in ('course-media', 'course-files') and public.is_admin());
