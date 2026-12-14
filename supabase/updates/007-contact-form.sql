-- =====================================================================
-- UPDATE 007: CONTACT FORM (platform upgrade part 6)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- 1. Messages from the Contact page go through send_contact_message():
--    - a hidden "website" field (honeypot): bots that fill it get a
--      polite "sent" and nothing is saved;
--    - plain checks on every field (the table's length limits stay too);
--    - a limit on how often one visitor can send: 3 an hour and 6 a day
--      from one email address, 5 an hour from one connection, and 60 an
--      hour for the whole site, so a flood cannot fill the inbox.
-- 2. Nobody may write to contact_messages directly any more, so these
--    rules cannot be skipped.
-- 3. The default contact email becomes discoursiaai@gmail.com, but only
--    if it is still the old address (a changed email is left alone).
-- =====================================================================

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

-- direct writes closed: the function above is the only way in
drop policy if exists "public: send a message" on public.contact_messages;
revoke insert on public.contact_messages from anon, authenticated;
revoke insert (name, email, topic, message) on public.contact_messages from anon, authenticated;
revoke all on function public.send_contact_message(text, text, text, text, text) from public;
grant execute on function public.send_contact_message(text, text, text, text, text) to anon, authenticated;

-- the new default contact email (only replaces the old one)
update public.site_settings
set value = '"discoursiaai@gmail.com"'::jsonb
where key = 'contact_email' and value = '"janamsaab15@gmail.com"'::jsonb;

-- Check: every column should say true.
select
  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'send_contact_message') as contact_form_ready,
  not has_any_column_privilege('anon', 'public.contact_messages', 'INSERT')
    and not has_any_column_privilege('authenticated', 'public.contact_messages', 'INSERT') as direct_writes_closed,
  coalesce((select value #>> '{}' from public.site_settings where key = 'contact_email'), '') <> 'janamsaab15@gmail.com' as contact_email_updated;
