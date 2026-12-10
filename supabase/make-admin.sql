-- =====================================================================
-- MAKE SOMEONE AN ADMIN
-- 1. The person signs up on the site and confirms their email first.
-- 2. In the last line, replace the capital-letter placeholder with their
--    email. Keep the quotes around it.
-- 3. Run this in the Supabase SQL Editor. It should say "1 row" changed.
--    "0 rows" means no account has that email yet; check the spelling.
-- =====================================================================

update public.profiles
set role = 'admin'
where lower(email) = lower('PUT-THEIR-EMAIL-HERE');
