# SCHEMA (Supabase / Postgres), column level

STEP 0 RULE: turn this into migrations, implement the RPCs, write RLS tests, run them locally, report any deviations, then wait for approval. Improve it if you find real problems, but list every change.

## Tables
```sql
create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  goal text not null check (goal in ('fitness','focus','discipline')),
  diet_pref text check (diet_pref in ('veg','non_veg','eggetarian')),
  wake_target time,
  sleep_target time,
  timezone text not null default 'Asia/Kolkata',
  language text not null default 'en' check (language in ('en','hi')),
  reminder_time time,
  quiet_start time default '22:00',
  quiet_end time default '06:00',
  age_confirmed_at timestamptz not null,
  total_xp integer not null default 0 check (total_xp >= 0),   -- server-maintained only
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table app_admins (user_id uuid primary key references auth.users(id) on delete cascade);

create table consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('terms','privacy','age_18')),
  version text not null,
  accepted_at timestamptz not null default now()
);

create table arcs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  season text not null check (season in ('winter','exam_new_year','summer','monsoon','custom')),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table challenge_templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  duration_days integer not null check (duration_days between 7 and 365),
  rest_weekday smallint not null default 0 check (rest_weekday between 0 and 6), -- 0 = Sunday
  is_published boolean not null default false
);

create table template_tasks (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references challenge_templates(id) on delete cascade,
  key text not null,
  title_en text not null,
  title_hi text,
  category text not null check (category in ('wake','workout','meal','water','deep_work','phone_free','sleep','custom')),
  sort_order integer not null default 0,
  xp integer not null default 10 check (xp between 0 and 50),
  is_required boolean not null default true,
  unique (template_id, key)
);

create table challenges (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references challenge_templates(id),
  arc_id uuid references arcs(id),
  title text not null,
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  status text not null default 'scheduled' check (status in ('scheduled','active','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  challenge_id uuid not null references challenges(id),
  status text not null default 'active' check (status in ('active','completed','left')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  unique (user_id, challenge_id)
);
create unique index one_active_enrollment on enrollments(user_id) where status = 'active';

-- current state of a task on a day (one row per enrollment/task/day)
create table daily_checkins (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references enrollments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  task_id uuid not null references template_tasks(id),
  local_date date not null,
  is_done boolean not null,
  state_client_ts timestamptz not null,     -- client_ts of the event that set current state
  last_event_id uuid not null,
  updated_at timestamptz not null default now(),
  unique (enrollment_id, task_id, local_date)
);
create index on daily_checkins (user_id, local_date);

-- append-only event log: idempotency + audit for offline sync
create table checkin_events (
  event_id uuid primary key,                -- generated on the client
  user_id uuid not null references profiles(id) on delete cascade,
  enrollment_id uuid not null references enrollments(id) on delete cascade,
  task_id uuid not null references template_tasks(id),
  local_date date not null,
  action text not null check (action in ('set_done','set_undone')),
  client_ts timestamptz not null,
  device_id text not null,
  received_at timestamptz not null default now(),
  result text not null check (result in ('applied','stale','rejected')),
  reject_reason text
);

-- server-derived, recomputable. Clients never write this.
create table day_summaries (
  enrollment_id uuid not null references enrollments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  local_date date not null,
  required_total integer not null,
  required_done integer not null,
  is_rest_day boolean not null default false,
  is_complete boolean not null default false,
  xp_earned integer not null default 0,
  primary key (enrollment_id, local_date)
);
create index on day_summaries (user_id, local_date);

create table streaks (
  user_id uuid primary key references profiles(id) on delete cascade,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_counted_date date,
  freezes_available smallint not null default 1 check (freezes_available between 0 and 1),
  freeze_week_start date
);

-- one deterministic row per user/enrollment/day; recompute upserts the amount
create table xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  enrollment_id uuid references enrollments(id) on delete set null,
  local_date date not null,
  kind text not null check (kind in ('day','bonus')),
  amount integer not null check (amount >= 0),
  unique (user_id, enrollment_id, local_date, kind)
);

create table squads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 30),
  owner_id uuid not null references profiles(id),
  invite_code text unique not null,
  challenge_id uuid references challenges(id),
  max_members smallint not null default 10 check (max_members between 3 and 10),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table squad_members (
  squad_id uuid not null references squads(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (squad_id, user_id)
);
create unique index one_active_squad on squad_members(user_id) where left_at is null;

create table reactions (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references squads(id) on delete cascade,
  from_user uuid not null references profiles(id) on delete cascade,
  to_user uuid not null references profiles(id) on delete cascade,
  local_date date not null,
  emoji text not null check (emoji in ('🔥','💪','👏','⚡')),
  check (from_user <> to_user),
  unique (from_user, to_user, local_date, emoji)
);

create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);

create table private_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  local_date date not null,
  body text not null check (char_length(body) <= 1000),
  unique (user_id, local_date)
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete set null,
  squad_id uuid references squads(id) on delete set null,
  target_user_id uuid references profiles(id) on delete set null,
  reason text not null check (char_length(reason) <= 500),
  status text not null default 'open' check (status in ('open','reviewed','closed')),
  created_at timestamptz not null default now()
);
```

## Row Level Security (enable RLS on every table)
- profiles, consents, push_subscriptions, private_notes, enrollments, daily_checkins, day_summaries, streaks, xp_events: owner can SELECT own rows. Owner can INSERT/UPDATE/DELETE only where noted below.
- profiles UPDATE: column-level grant only for display_name, goal, diet_pref, wake_target, sleep_target, timezone, language, reminder_time, quiet_start, quiet_end. Never total_xp, age_confirmed_at, deleted_at.
- daily_checkins, checkin_events, day_summaries, streaks, xp_events: NO direct client writes. Writes only through `submit_checkin_batch` (SECURITY DEFINER).
- private_notes: owner full access; nobody else, including squad members.
- arcs, challenge_templates, template_tasks, challenges: authenticated users SELECT published rows; only app_admins write.
- squads, squad_members, reactions: members can read their own squad; owner can update squad; reactions insert only to a fellow member of the same squad.
- Squad completion data is exposed ONLY via `squad_daily_status` (below), never via direct SELECT on day_summaries or daily_checkins.
- reports: reporter can INSERT and read own; app_admins can read and update status.

## RPC functions (SECURITY DEFINER, set search_path explicitly, validate auth.uid())
- `submit_checkin_batch(events jsonb) returns jsonb`: policy in SYNC_AND_RULES.md. Returns per-event result.
- `recompute_day(enrollment_id uuid, local_date date)`: rebuilds day_summaries and the xp_events row, updates profiles.total_xp.
- `recompute_streak(user_id uuid)`: rebuilds streaks deterministically from day_summaries.
- `squad_daily_status(squad_id uuid, local_date date) returns table(user_id, display_name, is_complete, is_rest_day)`: caller must be an active member.
- `join_squad_by_code(code text)`: enforces max_members and one-active-squad.
- `export_my_data() returns jsonb` and `delete_my_account()`.

## Required tests
RLS isolation between two users; non-member cannot see squad data; client cannot write xp/streaks/summaries; duplicate event_id is idempotent; deleting an account removes personal rows.
