-- =====================================================================
-- UPDATE 013: GROUPS WITH WEEKLY MILESTONES (platform upgrade part 12)
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- course_groups       a group of students taking one course together: a
--                     name (+ Arabic), the Sunday its week 1 starts, how
--                     students join ('open' = anyone may pick it, 'code' =
--                     only with an invite code, for universities and
--                     companies) and whether it is open or closed.
-- group_invite_codes  the invite code of a group (admins only; students
--                     never read codes, they hand one to join_group).
-- group_milestones    one milestone per week (week 1, 2, ...), a title in
--                     English and Arabic, optionally a module of the course.
-- group_members       who is in which group; one group per course per
--                     student (unique user + course); hidden_from_board.
--
-- Weeks: a group starts on a Sunday, so its weeks are the Kuwait weeks
-- (Sunday to Saturday) that part 11 uses. Week 1 is the week of starts_on;
-- "days left" counts today. Steps are the part 11 steps (done_steps).
-- A milestone with a module is reached when every published lesson of that
-- module is completed.
--
-- Security: students write nothing directly. They join, move, leave and
-- hide themselves only through join_group, move_group, leave_group and
-- set_board_visibility. They read their own memberships, the open groups
-- of published courses, the groups they are in, and those groups'
-- milestones. The weekly board (group_board) is for members and admins
-- only and gives first name + initial and step counts, never ids, emails
-- or full names. Admins create and change groups and milestones directly
-- (row level security) and read every member's progress through
-- admin_group_progress.
-- =====================================================================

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

-- privileges: students read through row level security and act only
-- through the functions; admins write groups and milestones directly;
-- invite codes only through admin_new_group_code; the working functions
-- are for the database only
revoke all on public.course_groups, public.group_milestones, public.group_members,
              public.group_invite_codes from anon, authenticated;
grant select on public.course_groups, public.group_milestones, public.group_members,
                public.group_invite_codes to authenticated;
grant insert, update, delete on public.course_groups, public.group_milestones to authenticated;
grant delete on public.group_members to authenticated;
revoke all on function public.group_week(date, date) from public, anon, authenticated;
revoke all on function public.board_name(text) from public, anon, authenticated;
revoke all on function public.milestone_reached(uuid, uuid) from public, anon, authenticated;
revoke all on function public.group_week_steps(uuid, uuid, date) from public, anon, authenticated;
revoke all on function public.group_summary(uuid, uuid, date) from public, anon, authenticated;
revoke all on function public.group_from_choice(uuid, text) from public, anon, authenticated;
revoke all on function public.group_board_on(uuid, uuid, date) from public, anon, authenticated;
revoke all on function public.my_groups() from public, anon;
revoke all on function public.my_course_group(uuid) from public, anon;
revoke all on function public.join_group(uuid, text) from public, anon;
revoke all on function public.move_group(uuid, text) from public, anon;
revoke all on function public.leave_group(uuid) from public, anon;
revoke all on function public.set_board_visibility(uuid, boolean) from public, anon;
revoke all on function public.group_board(uuid) from public, anon;
revoke all on function public.admin_new_group_code(uuid) from public, anon;
revoke all on function public.admin_group_progress(uuid) from public, anon;
grant execute on function public.my_groups() to authenticated;
grant execute on function public.my_course_group(uuid) to authenticated;
grant execute on function public.join_group(uuid, text) to authenticated;
grant execute on function public.move_group(uuid, text) to authenticated;
grant execute on function public.leave_group(uuid) to authenticated;
grant execute on function public.set_board_visibility(uuid, boolean) to authenticated;
grant execute on function public.group_board(uuid) to authenticated;
grant execute on function public.admin_new_group_code(uuid) to authenticated;
grant execute on function public.admin_group_progress(uuid) to authenticated;

-- Check: every column should say true.
select
  (select count(*) from pg_tables where schemaname = 'public' and rowsecurity
    and tablename in ('course_groups', 'group_milestones', 'group_members', 'group_invite_codes')) = 4
    and exists (select 1 from pg_proc where proname = 'group_board')
    and exists (select 1 from pg_proc where proname = 'join_group')
    and has_function_privilege('authenticated', 'public.group_board(uuid)', 'execute')
    and not has_function_privilege('anon', 'public.group_board(uuid)', 'execute')
    and not has_function_privilege('authenticated', 'public.group_board_on(uuid, uuid, date)', 'execute')
    and not has_function_privilege('authenticated', 'public.group_summary(uuid, uuid, date)', 'execute')
    and not has_table_privilege('authenticated', 'public.group_members', 'INSERT')
    and not has_table_privilege('authenticated', 'public.group_members', 'UPDATE')
    and not has_table_privilege('authenticated', 'public.group_invite_codes', 'INSERT')
    and not has_table_privilege('authenticated', 'public.group_invite_codes', 'UPDATE')
    and not has_table_privilege('anon', 'public.course_groups', 'SELECT')
    and not exists (select 1 from pg_policies where schemaname = 'public'
                    and tablename = 'group_invite_codes' and policyname not like 'admin%')
    as groups_ready;
