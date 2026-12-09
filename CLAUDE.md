# Discoursia.ai

A learning platform for a Kuwaiti startup. It must look established:
professional, classy, modern. Live at discoursia-sable.vercel.app
(Vercel deploys on every push to main; repo lianajomaa/discoursia).

## Stack
React 19, Vite, React Router 7, Tailwind v4. No backend yet: learner
progress is in localStorage through src/context/ProgressContext.jsx,
written so that moving to an API changes that one file.

## Structure
- src/index.css: the design system (plain CSS classes). Element rules
  must stay inside `@layer base`, or they override Tailwind utilities.
- src/data/courses.js and plans.js: single source of truth for courses
  and packages. Lesson content fields are still empty.
- src/components/academy/: AcademyLayout (header, mobile menu, footer),
  PageHead (short navy banner), SectionHead (numbered section head, pass
  `to` to make it a link), Reveal (scroll fade-in), Tier (package card),
  Explorer (list + live panel), Rotator, CountUp, CourseCard.
- src/pages/: marketing pages use the design system; lesson, quiz,
  exercise, dashboard and certificate pages are still Tailwind.

## Design rules
- Navy (#232942) only in the header, the short banner, and the closing
  and footer. Everything between is white and soft paper. No gold, no purple.
- Fonts: Fraunces for headings, Inter for body.
- Every card is a real link to its own page. Never nest a link in a link.
- Cards share one hover: lift, a line across the top, the arrow fills.
- Keep copy short: one idea per section.
- Prices are in KWD. Checkout shows three decimals (5.000 KWD) and lists
  KNET before card.
- Check phone width (390px) for sideways scrolling after layout changes.

## Decisions already made
- Sign-in: email and password, email confirmation required.
- Visitors can browse everything except lessons without an account.
- Backend: Supabase (auth, database, storage). Build order: accounts,
  then progress in the database, then the admin dashboard, then payments.
- Payments: MyFatoorah or Tap, because Stripe does not support KNET.
  Grant access on the server after the provider confirms, never in the browser.
- Checkout is a design only: inputs are disabled and it says so.

## Still to do
- Supabase project, tables with row-level security, sign up, sign in,
  forgot password, protected routes.
- Admin dashboard in three groups: business (overview, students,
  enrolments, payments, certificates), content (courses, lessons,
  quizzes, resources), settings (packages, institutions).
- A lesson editor, since most lessons have no content.
- CertificatePage still shows the old "JS" mark instead of the logo.
- Terms and Privacy are placeholder drafts.
- Contact page email should change to the new Discoursia address.
- No link preview image for WhatsApp or LinkedIn.

## Working style
Explain changes in plain words. Run `npm run build` before any commit.
Show me what will change before large edits.
Never push without asking me first. A push to main deploys to the live site.
