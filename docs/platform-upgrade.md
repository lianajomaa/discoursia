We are upgrading the platform so it feels like a premium learning product. I approved a design for three areas: the student portal, the lesson experience, and admin analytics. Save this whole message as docs/platform-upgrade.md, add a short pointer to it in CLAUDE.md, then do PART 1 only and stop.

RULES FOR EVERY PART
- All rules in docs/backend-plan.md still apply: security lives in the database, never the service_role key, build must pass, commit, never push unless I say "push", then stop and give me simple numbered steps for anything I must do by hand.
- Database changes go in a new numbered file in supabase/updates/. Add security checks for every new table and function to the existing test suite and tell me how many pass. I will run the update when you say "copy update".
- Use the existing design system (tokens and classes in src/index.css, Fraunces for headings, Inter for text, Reveal, CountUp). Navy #232942 and #333B60, accent #5A7FBF, light #8FADDC, paper #F7F8FB, tint #EEF2FA, lines #E3E6EF. Square corners, thin borders, white cards.
- Motion everywhere, but calm: cards lift about 4px on hover with a soft shadow and the border turning light blue; progress rings and bars draw themselves in when they scroll into view; numbers count up; buttons change colour smoothly. Respect prefers-reduced-motion.
- Everything shows REAL data. No sample numbers anywhere. Every section needs a good-looking empty state, because at launch there will be very few students.
- Every page must work on a phone with no sideways scrolling. Real buttons and links, visible focus, readable contrast.
- The old lesson, quiz, exercise, assessment, dashboard and certificate pages still use old Tailwind styling. Rebuild them in the design system as part of this work. You may fix the grey-blue background rule you flagged earlier.
- Do not change the public marketing pages.

PART 1 - STUDENT PORTAL (/dashboard, "My learning")
Database:
- profiles.weekly_goal (integer, default 5, between 1 and 14). Students may update it on their own profile.
- A function my_learning_stats() for the signed-in student that returns: lessons completed, minutes learned (sum of duration of completed lessons), knowledge checks passed, certificates earned, current streak in days, which days of the current week had activity, and lessons completed this week. A day counts as active if the student completed a lesson, passed a check or submitted an exercise. Use Asia/Kuwait time for day boundaries and a Sunday-to-Saturday week.
- Achievements are calculated from real data inside the database, never written by the browser: First lesson, First check passed, 5-day streak, Module complete, Course complete, First certificate.
Page, top to bottom:
1. Navy banner: small label "My learning", heading "Welcome back, [first name]." with the name in light-blue italics, one line under it that says how many steps remain to the next certificate (or a friendly line if no course is started). On the right, two glass cards: "Learning streak" with "N days in a row" and seven day dots for this week (filled = active, ringed = today, dashed = still to come), and "Weekly goal" with a small ring showing lessons this week out of the goal. The goal can be changed.
2. A large white "Continue learning" card overlapping the bottom of the banner: lesson title, course name, module and lesson number, minutes, a progress bar with "X of Y steps complete", a dark "Continue lesson" button and an outline "View course outline" button, and a large progress ring with the percentage on the right. If nothing is started, this card invites them to pick a course.
3. Four stat tiles: lessons completed, time spent learning, knowledge checks passed, certificates earned.
4. Two columns. Left, "My courses": one card per course with a small progress ring, audience and status label, title, modules/lessons/hours line, and a Continue or Start course button; under them a tinted strip with the student's plan and its end date. Right, "Your learning path" for the current course: a vertical timeline of modules, then the final assessment, then the certificate, showing done (filled circle with a tick), "you are here" (ringed circle), and upcoming (empty circle).
5. "Achievements": six badge cards, earned ones with a dark circle icon, locked ones dashed and grey with a short hint of how to earn them, and "N of 6 earned".
6. Certificates earned, each linking to its certificate page.

PART 2 - LESSON EXPERIENCE
Database:
- lesson_notes: user_id, lesson_id, body, updated_at, one per student per lesson. Only the student who wrote a note can read or change it. No admin access to notes, because the page promises "Only you can see it".
- lesson_views: user_id, lesson_id, first_opened_at, last_opened_at, open_count. A student writes only their own rows, only for lessons they may open. Admins can read totals.
- check_knowledge_answer(question_id, chosen_index): only for quizzes of kind knowledge_check, only with course access. Returns whether it is correct and the explanation, and records the student's first choice for scoring. The FINAL ASSESSMENT must keep using submit_quiz with everything submitted at once and no per-question feedback, so answers cannot be discovered by guessing.
Page:
- Slim navy top bar: back link with the course name, a course progress bar with "X of Y · N%", and an "Exit lesson" button.
- Two columns on desktop. Left: a 16:9 video stage (dark navy, large white play button; plays the lesson's YouTube or Vimeo link), then the module label, lesson title, and a line with lesson number, minutes and what it includes. Tabs: Overview, My notes, Knowledge check, Exercise, Resources. Hide any tab the lesson does not have.
- Overview: "In this lesson" with numbered objectives, the introduction, and takeaways.
- My notes: a text box that saves automatically a moment after typing stops, shows "Saved", and a "Download my notes" button that downloads all the student's notes for the course as a text file.
- Knowledge check: one question at a time. Options are full-width buttons with a letter circle. On click, the chosen option turns green with "Correct" or amber with "Try again", and a feedback box slides in with the explanation. Then "Next question". At the end show the score and whether they passed.
- Bottom: previous-lesson button on the left, "Mark complete and continue" on the right. It completes the lesson and opens the next one.
- Right column "Course content": every module and lesson with a status circle (tick = done, ring = current, empty = not started), small tags (Check, Exercise, Worksheet), minutes, the current lesson highlighted, locked lessons with a lock, and a dark card at the bottom for the final assessment and certificate. On a phone this column becomes a "Course content" button that opens a panel.
- When the last step of a course is completed, show a celebration screen: heading, the course name, what they achieved, and a button to get the certificate.
- Rebuild the exercise page, the final assessment page and the certificate page to match.

PART 3 - ADMIN ANALYTICS (/admin overview)
Database: admin_analytics(range) that checks is_admin() and returns everything below for 7 days, 30 days or 12 months, including the change against the previous period.
Page:
- Heading "Good [morning/afternoon/evening], [first name]." and a line saying what period is shown. Three range buttons: 7 days, 30 days, 12 months.
- Four tiles: Students, Active paid plans, Lessons completed, Certificates issued. Each has the number, a small trend line, and the change in the period in green.
- "New students per week": a line chart for the last 12 weeks with a soft fill under it. Draw charts as inline SVG, no chart library. The line draws itself in.
- "Students by plan": a donut chart with the total in the middle and a legend with counts. Use shades that differ in lightness, not only colour.
- "Where students stop": horizontal bars for Signed up, Started a course, Finished module 1, Passed the final assessment, Earned a certificate, each with count and percentage.
- "Most opened lessons": top five with bars and counts, from lesson_views.
- "Newest students": a real table with Student, Plan (as a small coloured tag), Progress (bar and percentage) and Joined, linking to the student's page. It scrolls sideways inside its box on a phone.
- "Recent activity": the latest sign-ups, checks passed, certificates and messages, with a refresh button.
- Keep the existing sidebar and all existing admin pages working.

Start PART 1 now.

PART 4 - ARABIC VERSION
The visitor can choose English or Arabic. English stays the default.
- A language switch in the header and footer, on every page including the portal and admin: "EN" and "العربية". Remember the choice in the browser, and for signed-in users save it on their profile (new column profiles.language, 'en' or 'ar', which the student may update) so it follows them across devices.
- Put every piece of interface text into translation files (English and Arabic). No hard-coded text left in components. Use a small, light approach; do not add a heavy library unless you need it.
- Arabic is Modern Standard Arabic, professional and warm, suitable for Kuwait. Keep "Discoursia.ai" in Latin letters. Use Western digits (1, 2, 3). Show the currency as "د.ك" in Arabic and KWD in English. Format dates for Kuwait.
- Right-to-left done properly: set lang and dir on the html element, use CSS logical properties so the whole layout mirrors (header, menus, cards, sidebars, timeline, tables, admin sidebar), arrows and chevrons point the other way, progress bars fill from the right, the ticker moves the other way, charts read right to left where that is natural.
- Arabic typography: load Arabic fonts from Google Fonts only when Arabic is active. Suggested: IBM Plex Sans Arabic for text and an elegant Arabic serif such as Noto Naskh Arabic or Amiri for headings, to match the feel of Fraunces. For Arabic, remove letter-spacing, uppercase and italics (they break Arabic letters), and give lines a little more height.
- Course content: add Arabic fields in the database for everything a student reads (course title, subtitle, descriptions, outcomes, includes, module titles, lesson titles, lesson content, quiz questions, options and explanations, exercises, resources titles, plan names, taglines and features). When Arabic is chosen, show the Arabic text, and fall back to English when the Arabic is empty. Add the Arabic fields to the admin editors, side by side with the English ones, with a clear "Arabic missing" marker.
- Write a first Arabic draft for the existing courses, modules, lessons and plans, and put it in a seed update. List every piece of Arabic you wrote in docs/arabic-review.md so Jana can review and correct it before launch. Mark the Terms and Privacy pages in Arabic as drafts that need review too.
- Certificates and the verify page follow the chosen language.
- Check every page in Arabic at phone and desktop width: no overflow, nothing cut off, no leftover English, nothing still aligned the wrong way.

---

PARTS 5, 6 AND 7 (added later; same rules as above)

Work on your own until everything below is finished. Do not stop between parts, do not ask me questions (write your choices in "Decisions I made"), commit after each part, and NEVER push. All earlier rules still apply. Put any database changes into ONE file, supabase/updates/run-all-pending.sql, safe to run twice, and make every page open without errors before I run it.

The platform works, but it feels a bit complicated. I want it to feel effortless and very professional for students, and very simple for Jana, who is not technical. Keep the visual design. Simplify the journey, the wording and the number of choices. Everything must stay correct in English and Arabic.

PART 5A - SIMPLER STUDENT JOURNEY
Principles: one obvious main button on every screen. Plain words. No dead ends: every screen says what to do next. Fewer choices at each step. The same name for the same thing everywhere (Lesson, Knowledge check, Exercise, Final assessment, Certificate).
- First look at the whole journey as a new visitor and as a returning student, list every point where someone could hesitate or get lost, and fix each one. Put that list in your summary.
- Sign up: only name, email and password, plus two large buttons for "I am a student" / "I am a professional". After confirming the email, the student lands straight in the course they were looking at, or on My learning with one clear "Choose your first course" action. Never on an empty page.
- When signed in, the header is short: My learning, Courses, the language switch, and the account menu. The marketing links move into the footer for signed-in users.
- My learning: the "Continue learning" card is the first thing and the only strong button. A brand-new student sees a short "Getting started" card with three steps (choose a course, finish your first lesson, earn your certificate) instead of empty numbers. Move "Your details" to a separate Account page reached from the account menu.
- Course page: one main button that changes with the situation: "Start free lesson", "Continue", "Unlock this course", or "Get your certificate".
- Lesson page: one main button at the bottom that always moves forward ("Next: [name of the next step]"). Show only the tabs that lesson really has. If a lesson has a knowledge check or exercise, the forward button leads into it, so the student never has to hunt for it.
- Locked content: one calm screen that says what plan is needed and has one button. No technical messages anywhere; rewrite every error in friendly, plain language that says what to do.
- Check all of it on a phone.

PART 5B - SIMPLER ADMIN FOR JANA
She should be able to do every common job without help and without learning technical words.
- Getting in: when an admin signs in, take her straight to /admin. Opening /admin while signed out asks her to sign in and then returns her there. Show a clear "Admin dashboard" button in the header for admins.
- Sidebar with five items only: Home, Courses, Students, Messages, Settings. Put Plans and prices, Site settings, Admins and Payments inside Settings. Put Certificates inside Students.
- Home starts with "What would you like to do?" and four large buttons: Add a lesson, Add a course, Give a student access, Read messages. Under it, "Needs your attention": new messages, lessons with no content, missing Arabic, courses not yet published. The analytics come after that.
- Course editing as three clear steps with a progress line: 1 Course details, 2 Modules and lessons, 3 Publish. Show a checklist "This course is ready when..." that ticks itself and says exactly what is missing. A lesson is edited on one page in simple sections: Video, Introduction, What students will learn, Knowledge check, Exercise, Files. Each section has one line of help text.
- A knowledge check question is a simple form: the question, four answers, choose the correct one, a short explanation.
- No technical words on screen: no "slug", "key", "status", "jsonb". Create web addresses and internal names automatically from the title. Say "Visible to students: Yes / No" instead of draft and published.
- Saving: save automatically where it is safe and show "Saved", otherwise one Save button that stays in view. Warn before leaving with unsaved changes. Every delete or unpublish asks first and says what will happen to students.
- Giving access: on a student's page, one button "Give access", then choose the plan, choose how long (1 month, 3 months, 1 year, or pick a date), confirm.
- Add a short "How to use this dashboard" page inside the admin, in English and Arabic, with one short paragraph per job.
- Set the default contact email in Site settings to discoursiaai@gmail.com if it is still the old address.

PART 6 - CONTACT FORM
Replace the email link on the Contact page with a real form: name, email, a topic choice (General question, For universities and organisations, Help with my account), and message. It saves to contact_messages and appears in the admin Messages inbox. Show a clear thank-you state. Protect it: length limits in the database, a hidden honeypot field, a sensible limit on how often one visitor can send. Keep the page's look. English and Arabic.

PART 7 - FINAL CHECK
Do PHASE 5 from docs/backend-plan.md across everything built so far: go through the full journey as a new visitor, a free student, a student with a plan, and the admin, in English and in Arabic, on phone and desktop. Fix what is broken. Review every table's security rules once more and run the whole check suite. Update CLAUDE.md and the docs.

WHEN DONE
One summary in simple words: what changed in each part, the places you found where people could get lost and how you fixed them, the update file for me to run, a short test checklist with page addresses, "Decisions I made", anything that did not work or was not tested, and the list of what is still open before launch. Then stop. Do not push.

---

PARTS 8 TO 13 (added later; same rules as above)

Work on your own until everything below is finished. Do not stop between parts, do not ask questions (write your choices in "Decisions I made"), commit after each part, NEVER push. All earlier rules apply, above all: never remove or hide an existing page, section or feature. Database changes go into supabase/updates/run-all-pending.sql, safe to run twice, with a new true/false column in the final check row for each part. Every page must open without errors before I run it. English and Arabic, phone and desktop. Add this to docs/platform-upgrade.md as PARTS 8 to 13.

PART 8 - BEFORE SIGN-IN
Goal: a visitor tastes the product in under a minute, with no form in the way.
- Menu for visitors, only the important items: Home, Courses, Packages, About, Contact, then "Sign in" and a strong "Start free" button. "For students" and "For professionals" open from a small dropdown under Courses and stay in the footer. No page is removed.
- Home page: keep every section it has now, in the same order. Courses and Packages stay OFF the home page but remain as their own pages. In the banner, the main button becomes "Start free lesson", "Explore courses" stays as the second button, and "See packages" stays as a smaller link under them. Add one new section before the closing: "Meet your instructor" about Jana, with a photo slot, a short biography and her areas of expertise. Do not invent facts about her: use only what the About page already says, mark the rest as placeholders, and make this section editable in the admin Site settings.
- Welcome quiz behind "Start free": three steps, one tap each: "I am a university student / a professional", "My goal" (three choices that fit the two courses), "I can study 2 / 3 / 5 days a week". Then one result screen: the recommended course, the finish date this leads to, and "Start my first lesson". It can be skipped. No account needed.
- The first lesson of each published course opens WITHOUT an account, including its knowledge check and exercise, so the visitor experiences the full sequence. Database: only lessons marked as preview in published courses become readable by visitors. Everything else stays protected exactly as now. Checking an answer for a visitor works only on preview lessons and saves nothing. Add security tests proving a visitor still cannot read any non-preview lesson, any answer key, or any other person's data.
- A visitor's progress, notes and quiz answers for the free lesson live in their browser. At the end of the lesson show "Save your progress" with a short sign-up (name, email, password). After they confirm their email, move the quiz answers, the study plan and the finished lesson into their account and land them on My learning.
- Course page for visitors, in this order: headline with the outcome and who it is for; the "Start free lesson" button; what you will be able to do; the full course map with the free lesson marked; how every course works; what is included, the files and a certificate preview; the instructor; questions and answers (time needed, prerequisites, certificate, Arabic, what is free); closing button. No invented testimonials, numbers or reviews anywhere.
- Students and Professionals pages: each ends with its recommended course and the "Start free lesson" button.

PART 9 - AFTER SIGN-IN: STRUCTURE AND FLOW
Goal: the student always has one obvious next step and never hunts for the quizzes.
- Menu when signed in, only the important items: Home, Courses, My learning, Help, then the account menu (Account, My plan, Certificates, Sign out). On phones add a bottom bar with Home, Courses, My learning, Help. Admins see the same plus the "Admin dashboard" button. Always show a clear way back.
- My learning opens with one "Today" card: today's goal, what is next, and a single Continue button that resumes the exact step they left. Then "This week" (study plan, streak, group milestone), My courses, a suggested next course, and Achievements and certificates.
- The course page for a signed-in student is a course map: modules as sections, each lesson as a step on a path with its status (done, current, next, locked), with the knowledge checks, exercises, final assessment and certificate all on the path, one Continue button, and the files.
- A lesson is a guided sequence with a step bar at the top using the names from the home page strip: Watch (the video or written lesson), Practice (the exercise or worksheet), Check (the knowledge check), Apply (the key takeaways). Skip a step the lesson does not have. One Next button moves forward, Back goes to the previous step. This replaces the tabs. Notes and files open in a side panel available at every step.
- Every ending leads somewhere: a lesson-complete screen (what they finished, streak, next lesson), a module-complete screen, then the final assessment, the certificate, and a suggested next course.
- Account page: profile, language, plan and its end date, study plan, certificates.
- Walk the whole journey as a new visitor, a new student and a returning student, and remove every dead end and extra click. List them in your summary.

PART 10 - MESSAGES, CONTACT EMAIL, PACKAGES AND CHECKOUT
Messages are kept separate so nobody is confused:
- The public Contact page is for visitors only: general questions, and universities and organisations. Signed-in students who open it see a clear line sending them to Help instead.
- Students get their own Help page (in the menu): a few short answers to common questions, then "Message the Discoursia team". The form does not ask for their name or email because we already know them. Topics: My account, My plan, A lesson or quiz, My certificate, Something else. From a lesson's side panel, "Ask about this lesson" opens the same form with the lesson already attached.
- Under the form, "My messages": each message with its status (Sent, Answered) and the team's reply shown right there. A small dot on Help tells the student when a reply is waiting. Replies are shown inside the platform, because the email service is not set up yet.
- Database: student messages and replies live in their own tables, separate from contact_messages. A student can read and write only their own messages. Only admins can read all and reply. Add security tests for this.
- Admin inbox with two tabs that are never mixed: "Students" (with a reply box, the student's plan and the attached lesson) and "Website enquiries" (with the visitor's email and a "Reply by email" button). "Needs your attention" on the admin home counts each one separately.
The admin email:
- The public contact address is discoursiaai@gmail.com. Show it in one place on the Contact page and in the footer as "Email us", clearly separate from the forms.
- Never show an admin's name or sign-in email to students. Replies are signed "The Discoursia team".
Packages and Checkout stay separate pages:
- Packages and Checkout remain their own pages, exactly as designed. Checkout stays design-only with disabled inputs.
- Link to Packages from every place a student needs it: the menu, the course page ("See plans"), the locked-lesson screen, the end of the free lesson after sign-up, and "My plan" in the account menu.
- Each plan on the Packages page links to the Checkout page for that plan. Checkout has a clear link back to Packages.
- Do not put packages or checkout content inside other pages.

PART 11 - MY STUDY PLAN, DAILY GOAL AND STREAK REWARDS
- The plan starts from the welcome quiz answers. A student who skipped the quiz is asked in one friendly screen when they start a course: which days they study and how many steps per session. Show the finish date. They can change it any time, and "restart my plan" resets the dates without losing progress.
- Show "On track", "Ahead" or "N steps behind" on My learning and the course map, in encouraging words. A button adds the study sessions to their calendar (.ics file).
- Today's goal comes from the plan. Meeting it shows a short celebration.
- Streak rewards: one "streak freeze" earned each week the weekly goal is met, used automatically on a missed day, at most two saved. Badges at 3, 7, 14 and 30 days.
- All of it is calculated in the database from real activity. The browser can never award a streak, a freeze or a badge.

PART 12 - GROUPS WITH WEEKLY MILESTONES
- An admin creates a group for a course: name, start date, and one milestone per week (suggest one module per week automatically). A group is open to everyone or joined with an invite code, for universities and companies.
- A student can join one group per course, see this week's milestone and the days left, and move to a later group without losing work.
- A weekly group board: first name and initial only, steps completed this week, a gentle ranking. Never emails or full names. A student can hide themselves from the board.
- Members read only what the board needs, through a database function. Security tests: a member cannot read another member's profile, notes, answers or email, and a non-member sees nothing.
- Admin: a Groups page under Courses to create, edit and close groups and see each group's progress.

PART 13 - WORKS LIKE A PHONE APP
- Installable: a web app manifest with the Discoursia name, navy theme colour and icons made from the logo, plus the tags iPhones need.
- A service worker that caches only public app files (code, styles, fonts, logo) so it opens fast. Never cache signed-in data, lesson content or answers.
- A small, dismissible "Add Discoursia to your home screen" hint on phones, with the right steps for iPhone and Android.
- Check it opens full-screen from the home screen and returns to where the student stopped.

WHEN DONE
One summary in simple words: what changed in each part, the dead ends you removed, the update file to run, a test checklist with page addresses, "Decisions I made", and anything not tested. Then stop. Do not push.

TECHNICAL PLAN FOR PARTS 8 TO 13 (shared by every part)

Database updates (one file each, all folded into run-all-pending.sql via
scripts/build-pending.mjs, each adding ONE true/false column to the final
check row, and folded into supabase/schema.sql):
- 009-visitor-preview.sql (part 8): can_read_lesson() lets anyone (also
  signed out) read a lesson that is_preview + published in a published
  course; anon gets SELECT on lesson_content, quiz_questions, exercises,
  exercise_solutions, with RLS still limited to those preview lessons (the
  model answer of a preview exercise is readable by visitors too, since the
  visitor's answer stays in the browser). check_preview_answer(question,
  chosen) for anon + authenticated: preview knowledge checks only, returns
  correctness + explanation (+_ar), writes nothing. profiles gets
  study_goal text and study_days int (2|3|5), updatable by the owner.
  Check column: visitor_preview_ready.
- 010 (part 9, only if needed), e.g. enrollments.last_step text to resume
  the exact step. Check column: journey_ready.
- 011-student-help.sql (part 10): support_threads (user_id, topic code,
  lesson_id nullable, subject, status 'sent'|'answered'|'closed', timestamps)
  and support_messages (thread_id, author 'student'|'team', body,
  created_at, read_at). Student: own threads/messages only, insert own
  student messages only; admins: all + reply. Reply author shown as
  "The Discoursia team" (no admin id/name exposed to students).
  Check column: student_help_ready.
- 012-study-plan.sql (part 11): study_plans (user_id, course_id, study
  days smallint[] 0-6, steps_per_session, starts_on, unique user+course),
  streak, freezes and badges computed by security definer functions from
  lesson_progress / quiz_attempts / exercise_submissions; only the database
  writes rewards (no client grants). Check column: study_plan_ready.
- 013-groups.sql (part 12): course_groups, group_members, group milestones;
  group_board(group) security definer returning first name + initial and
  steps this week only. Check column: groups_ready.

Steps: a "step" is one lesson, one knowledge check, one exercise or the
final assessment (the same unit everywhere: plan, today's goal, groups,
"N steps behind").

Front end: new interface text goes into new dictionary pairs
src/i18n/en|ar/<area>.js (auto-loaded); new CSS into src/styles/<part>.css
imported at the top of src/index.css. Visitor data for the free lesson is
kept in localStorage under "discoursia.visitor" (progress, answers, notes,
exercise answer, welcome answers) and moved into the account after the
first signed-in load following email confirmation.
