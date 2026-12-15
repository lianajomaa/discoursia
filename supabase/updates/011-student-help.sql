-- =====================================================================
-- UPDATE 011: STUDENT HELP MESSAGES (platform upgrade part 10)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- Signed-in students message the team from /help (and from a lesson,
-- with the lesson attached). The team replies inside the platform,
-- signed "The Discoursia team". This is kept apart from contact_messages
-- (the public Contact page for visitors).
--
--   support_threads   one conversation: the student, a topic, an optional
--                     lesson, a short subject, and where it stands:
--                     'sent' (waiting for the team), 'answered', 'closed'
--   support_messages  the messages in it: author 'student' or 'team', the
--                     text, and read_at (when the student saw a reply)
--
-- Rules (row level security, column grants and functions):
-- - A student reads only their own threads and the messages in them.
-- - Nobody writes these tables directly. Students write through
--   send_support_message() (only as 'student', only into their own open
--   thread, with length checks and a sending limit) and mark replies read
--   through mark_support_read(). Only an admin can reply
--   (admin_reply_support) or change where a thread stands
--   (admin_set_support_status); admins may also delete a thread.
-- - Which admin replied is never stored next to the message: it goes to
--   admin_audit_log, which students cannot read. Students only ever see
--   "The Discoursia team".
-- =====================================================================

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

-- privileges: new tables get every right by default in Supabase, so take
-- that away first, then give back exactly what is needed
revoke all on public.support_threads, public.support_messages from anon, authenticated;
grant select on public.support_threads, public.support_messages to authenticated;
grant delete on public.support_threads to authenticated;
revoke all on function public.send_support_message(text, text, uuid, uuid) from public, anon;
revoke all on function public.mark_support_read(uuid) from public, anon;
revoke all on function public.admin_reply_support(uuid, text) from public, anon;
revoke all on function public.admin_set_support_status(uuid, text) from public, anon;
grant execute on function public.send_support_message(text, text, uuid, uuid) to authenticated;
grant execute on function public.mark_support_read(uuid) to authenticated;
grant execute on function public.admin_reply_support(uuid, text) to authenticated;
grant execute on function public.admin_set_support_status(uuid, text) to authenticated;

-- Check: every column should say true.
select
  (select count(*) from pg_tables where schemaname = 'public'
    and tablename in ('support_threads', 'support_messages') and rowsecurity) = 2
    and exists (select 1 from pg_proc where proname = 'send_support_message')
    and exists (select 1 from pg_proc where proname = 'admin_reply_support')
    and not has_table_privilege('anon', 'public.support_messages', 'SELECT')
    and not has_table_privilege('authenticated', 'public.support_messages', 'INSERT')
    and not has_table_privilege('authenticated', 'public.support_messages', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.support_threads', 'INSERT')
    and not has_table_privilege('authenticated', 'public.support_threads', 'UPDATE')
    and not has_function_privilege('anon', 'public.send_support_message(text, text, uuid, uuid)', 'execute')
    and not exists (select 1 from information_schema.columns where table_schema = 'public'
                    and table_name = 'support_messages' and column_name in ('admin_id', 'author_id'))
    as student_help_ready;
