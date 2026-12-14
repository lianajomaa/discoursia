# Backend plan

The brief for adding the backend to Discoursia, saved as it was given.
Phases run one at a time; see the "Backend" section of CLAUDE.md for where
things stand.

---

We are adding the backend to Discoursia: database, student accounts, student portal, and an admin dashboard for Jana. The backend is Supabase (auth + Postgres + storage).

First save this whole message as docs/backend-plan.md and add a short "Backend" section to CLAUDE.md that points to it. Then do PHASE 1 only and stop.

## RULES FOR EVERY PHASE
- One phase at a time. At the end of a phase: npm run build must pass, commit, then stop and tell me in simple numbered steps what I must do by hand. I am not a developer. Never push unless I say "push"; a push deploys to the live site.
- Never put the Supabase service_role / secret key in this project, in any file, or in browser code, and never ask me for it. Only the project URL and the publishable (anon) key are used, as VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local. Make sure .env.local is in .gitignore and add .env.example with empty values.
- Security lives in the database (row level security), not in React. Hiding a button is not protection. Every table has RLS enabled.
- Checkout stays design-only with disabled inputs. Do not collect card details. Until a payment provider is added, an admin grants access to paid plans by hand.
- Keep the existing design system (tokens and classes in src/index.css, PageHead, SectionHead, .xcard, Reveal). New pages must look like the rest of the site and work on phones. Do not change the look or wording of the public pages.
- Read src/data/courses.js, src/data/plans.js and src/context/ProgressContext.jsx first. The database must hold everything they hold.

## PHASE 1 - DATABASE
Create supabase/schema.sql (runs cleanly in the Supabase SQL Editor on a new project), supabase/seed.sql, supabase/make-admin.sql and supabase/checks.sql.

Tables (uuid ids unless stated, created_at/updated_at, indexes on foreign keys, check constraints on status fields and text lengths):
- profiles: id = auth.users.id, full_name, email, phone, track (student | professional), role (student | admin, default student).
- plans: id text (free, basic-student, pro-student, premium-student), name, price_kwd numeric(10,3), tagline, features jsonb, not_included jsonb, cta, badge, highlighted, course_limit (1 for Basic, 2 for Pro, null = all for Premium, 0 for Free), includes_certificate, is_active, sort_order.
- courses: slug unique, audience, title, subtitle, description, long_description, level, duration, duration_hours, has_certificate, outcomes jsonb, includes jsonb, certificate_title, certificate_description, cover_url, status (draft | published | archived), sort_order.
- modules: course_id, key, title, position.
- lessons: course_id, module_id, key (the current ids like pe-l1, unique per course, so existing URLs keep working), title, duration_minutes, position, is_preview, status. This is public information.
- lesson_content: lesson_id as primary key, video_url, intro, objectives jsonb, takeaways jsonb. This is protected. It is a separate table so lesson titles can be public while the content is not.
- resources: course_id, lesson_id (nullable), key, title, type, file_path. Titles are public; the files live in a private storage bucket.
- quizzes: course_id, lesson_id (nullable), kind (knowledge_check | final_assessment), key, title, description, passing_score default 70.
- quiz_questions: quiz_id, position, prompt, options jsonb.
- quiz_answer_keys: question_id as primary key, correct_index, explanation. Admin only. Students must never be able to read correct answers from the database.
- quiz_attempts: user_id, quiz_id, answers jsonb, score, total, percentage, passed.
- exercises: lesson_id, key, title, scenario, task.
- exercise_solutions: exercise_id as primary key, model_answer, key_considerations jsonb. Readable only by a student who has already submitted that exercise, or an admin.
- exercise_submissions: user_id, exercise_id, response, submitted_at, unique per user and exercise.
- subscriptions: user_id, plan_id, status (active | expired | cancelled), starts_at, ends_at, source (manual | payment), granted_by, payment_id.
- enrollments: user_id, course_id, enrolled_at, last_lesson_id, full_access boolean default false, completed_at, unique per user and course.
- lesson_progress: user_id, lesson_id, completed_at, unique per user and lesson.
- certificates: user_id, course_id, serial unique (format DSC-XX-XXXXXX), learner_name, course_title, issued_at, revoked_at, unique per user and course.
- payments (reserved for later): user_id, plan_id, amount_kwd numeric(10,3), currency default KWD, provider, provider_ref unique, method, status. No card data, ever.
- contact_messages: name, email, topic, message, status (new | read | archived).
- site_settings: key, value jsonb, is_public.
- admin_audit_log: actor_id, action, table_name, row_id, details jsonb.

Functions (security definer only where needed, always with "set search_path = ''"):
- Trigger on auth.users insert that creates the profile. Role is ALWAYS student here. Never read the role from user metadata, because users control that.
- is_admin().
- has_course_access(course_id): true for an admin, or for a student whose enrollment has full_access and who has an active, unexpired subscription.
- unlock_course(course_id): sets full_access if the student has an active subscription and has not used up the plan's course_limit.
- submit_quiz(quiz_id, answers): marks the answers inside the database, saves the attempt, returns score, passed, and explanations.
- issue_certificate(course_id): only if every published lesson is complete, the final assessment is passed (when it has questions), and the plan includes certificates. Returns the existing one if already issued.
- verify_certificate(serial): public; returns only learner name, course title, issue date and whether it is valid.
- admin_set_role(user_id, role), admin_grant_plan(user_id, plan_id, ends_at), admin_revoke_plan(subscription_id), admin_stats(). Each checks is_admin() and writes to admin_audit_log.

Row level security:
- Everyone (even signed out): read published courses, their modules, lesson titles, resource titles, active plans, public site settings; insert a contact message.
- Signed-in student: read and update own profile, but only full_name, phone and track (use column-level grants so role and email cannot be changed); read own subscriptions, enrollments, progress, attempts, submissions, certificates; read lesson_content, quiz_questions and exercises only when the lesson is a preview or has_course_access is true; insert own enrollment, lesson_progress and exercise_submissions under the same access rule.
- Students can never write to: subscriptions, payments, certificates, quiz_attempts (only through the functions), full_access, role.
- Admin: full read and write on everything.
- Storage: bucket course-media (public read, admin write) and bucket course-files (private, admin write, students read only with course access).

seed.sql: write scripts/build-seed.mjs that reads src/data/courses.js and src/data/plans.js and generates supabase/seed.sql with upserts, so running it twice is safe. Both existing courses are published; mark the first lesson of each course as a preview.

make-admin.sql: one statement that makes the account with a given email an admin, with the email as a clearly marked placeholder.

checks.sql: queries that prove it worked: every public table with RLS on, row counts per table, list of policies.

Before you finish phase 1, test the schema for real if you can (a local Postgres with a stub auth schema is fine): load schema and seed, then prove as a signed-out user, as a student, and as an admin that the rules above hold. In particular: a student cannot read quiz_answer_keys, cannot read lesson_content of a non-preview lesson without access, cannot change their own role, and cannot give themselves a subscription. Tell me honestly what you tested and what you could not.

Then stop and give me numbered steps to: open the Supabase SQL Editor, run schema.sql then seed.sql then checks.sql (copy each file to my clipboard for me when I ask), and where to find the project URL and publishable key.

## PHASE 2 - CONNECT AND ACCOUNTS
Install @supabase/supabase-js, add src/lib/supabase.js and an AuthContext. Pages: /signup (name, email, password, student or professional), /signin, /forgot-password, /reset-password, /auth/callback for the email confirmation link. Email confirmation is required. Header shows "Sign in" when signed out and an account menu (My learning, Sign out, and Admin for admins) when signed in. Protected routes send signed-out visitors to /signin and bring them back afterwards. Clear, friendly error messages. Tell me which settings to change in Supabase (Site URL, redirect URLs for the live site and for localhost) and which two variables to add in Vercel.

## PHASE 3 - STUDENT PORTAL AND REAL DATA
Courses, modules, lessons and plans now come from the database, in the same shape the pages already use, with loading and error states. Rewrite ProgressContext to use Supabase while keeping the same useProgress() API, so pages change as little as possible. /dashboard becomes the student portal: my courses with progress, continue where I left off, my plan and its end date, my certificates, edit my name. Lessons, quizzes, exercises and assessments require sign-in; locked lessons show a clear "this is part of a paid plan" screen linking to /packages. Quizzes are marked by submit_quiz, not in the browser. Certificates come from issue_certificate, use the Discoursia logo (not the old "JS" mark), and add a public /verify/:serial page.

## PHASE 4 - ADMIN DASHBOARD
I will make Jana an admin with make-admin.sql after she signs up. Build /admin, visible only to admins and protected by the database rules, with a sidebar in three groups:
- Business: Overview (students, active plans, enrollments, completions, certificates, new messages, recent sign-ups), Students (search, view one student's plan, progress and certificates, grant or end a plan), Messages (contact inbox, mark read, archive), Payments (read-only, empty for now).
- Content: Courses (add, edit, publish, unpublish, archive, reorder), and inside a course: modules and lessons (add, edit, reorder, delete with confirmation, mark as preview), the lesson editor (video link, intro, objectives, takeaways), knowledge checks and the final assessment (questions, options, correct answer, explanation), exercises with model answers, resources with file upload, and a preview-as-student button.
- Settings: Plans and prices (name, price in KWD, features, badge, course limit, active), Site settings (contact email, social links), Admins (add or remove an admin).
Every destructive action asks for confirmation. Every save shows success or a clear error.

## PHASE 5 - CHECK
Go through the whole flow as a new student and as the admin and fix what is broken. Review every table's policies once more. Update CLAUDE.md and docs/backend-plan.md with what now exists, and give me a short list of what is still open before launch (payment provider, own email service for confirmation emails, Terms and Privacy review).

---

## WHERE THINGS STAND (after platform upgrade parts 1-7, December 2026)

Built: database with row level security on every table (schema.sql,
updates 002-007), accounts with email confirmation, the student portal
(My learning, Account, lessons, knowledge checks, exercises, final
assessment, certificates, public certificate check), the admin dashboard
(Home with quick actions and analytics, Courses in three steps, Students
with Give access and Certificates, Messages, Settings, How to use this
dashboard), an Arabic version of the whole site, and a protected contact
form.

Security review (part 7), table by table:
- Catalogue (courses, modules, lessons, resources, quizzes, plans, public
  site settings): anyone reads published rows only; only admins write.
- Lesson material (lesson_content, quiz_questions, exercises, files):
  only students with access to that course (or free preview lessons).
- Answer keys: admins only. Students are marked by submit_quiz and
  check_knowledge_answer, which never return the right answer number.
- Model answers: hidden until the student has submitted the exercise.
- Personal rows (profiles, subscriptions, enrollments, progress,
  attempts, submissions, certificates, notes, views, answers): each
  student sees only their own; they may change only name, track, weekly
  goal and language on their profile. Plans and roles change only through
  the admin_* functions. Notes are private even from admins.
- contact_messages: nobody writes directly; send_contact_message() checks
  the fields, ignores bots and limits sending. Only admins read the inbox.
- Payments and the audit log: read-only (admins; students their own
  payments). Storage: course files only for students with access.
The automated check suite covers all of the above (349 checks).

Still open before launch:
1. A payment provider (MyFatoorah or Tap, for KNET). Until then Jana gives
   access by hand with "Give access"; checkout stays a design.
2. Our own email service for sign-up confirmation and password emails
   (Supabase's built-in sender is limited to a few emails an hour and may
   land in spam). Set it up in Supabase > Authentication > SMTP.
3. Terms and Privacy: placeholder drafts in English and Arabic; they need
   a lawyer's review.
4. Arabic review: Jana checks docs/arabic-review.md.
5. Course content: lesson videos, introductions, knowledge-check questions
   and exercises are still empty for most lessons (Admin > Home lists them).
6. A link preview image for WhatsApp and LinkedIn.
