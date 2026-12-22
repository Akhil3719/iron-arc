-- Supabase Migration: 20261001000000_initial_schema.sql
-- Initial Schema Definition for Discipline & Habit-Challenge Platform

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 40),
  goal TEXT NOT NULL CHECK (goal IN ('fitness','focus','discipline')),
  diet_pref TEXT CHECK (diet_pref IN ('veg','non_veg','eggetarian')),
  wake_target TIME,
  sleep_target TIME,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi')),
  reminder_time TIME,
  quiet_start TIME DEFAULT '22:00',
  quiet_end TIME DEFAULT '06:00',
  age_confirmed_at TIMESTAMPTZ NOT NULL,
  total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 2. App Admins
CREATE TABLE app_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 3. Consents
CREATE TABLE consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('terms','privacy','age_18')),
  version TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Arcs
CREATE TABLE arcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  season TEXT NOT NULL CHECK (season IN ('winter','exam_new_year','summer','monsoon','custom')),
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL CHECK (ends_on >= starts_on),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Challenge Templates
CREATE TABLE challenge_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  duration_days INTEGER NOT NULL CHECK (duration_days BETWEEN 7 AND 365),
  rest_weekday SMALLINT NOT NULL DEFAULT 0 CHECK (rest_weekday BETWEEN 0 AND 6), -- 0 = Sunday
  is_published BOOLEAN NOT NULL DEFAULT false
);

-- 6. Template Tasks
CREATE TABLE template_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES challenge_templates(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT,
  category TEXT NOT NULL CHECK (category IN ('wake','workout','meal','water','deep_work','phone_free','sleep','custom')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 10 CHECK (xp BETWEEN 0 AND 50),
  is_required BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (template_id, key)
);

-- 7. Challenges
CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES challenge_templates(id),
  arc_id UUID REFERENCES arcs(id),
  title TEXT NOT NULL,
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL CHECK (ends_on >= starts_on),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','active','completed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Enrollments
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES challenges(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','left')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  UNIQUE (user_id, challenge_id)
);
CREATE UNIQUE INDEX one_active_enrollment ON enrollments(user_id) WHERE status = 'active';

-- 9. Daily Check-ins
CREATE TABLE daily_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES template_tasks(id),
  local_date DATE NOT NULL,
  is_done BOOLEAN NOT NULL,
  state_client_ts TIMESTAMPTZ NOT NULL,
  last_event_id UUID NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (enrollment_id, task_id, local_date)
);
CREATE INDEX idx_daily_checkins_user_date ON daily_checkins (user_id, local_date);

-- 10. Checkin Events (Append-only log)
CREATE TABLE checkin_events (
  event_id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES template_tasks(id),
  local_date DATE NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('set_done','set_undone')),
  client_ts TIMESTAMPTZ NOT NULL,
  device_id TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  result TEXT NOT NULL CHECK (result IN ('applied','stale','rejected','duplicate')),
  reject_reason TEXT
);

-- 11. Day Summaries
CREATE TABLE day_summaries (
  enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_date DATE NOT NULL,
  required_total INTEGER NOT NULL,
  required_done INTEGER NOT NULL,
  is_rest_day BOOLEAN NOT NULL DEFAULT false,
  is_complete BOOLEAN NOT NULL DEFAULT false,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (enrollment_id, local_date)
);
CREATE INDEX idx_day_summaries_user_date ON day_summaries (user_id, local_date);

-- 12. Streaks
CREATE TABLE streaks (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_counted_date DATE,
  freezes_available SMALLINT NOT NULL DEFAULT 1 CHECK (freezes_available BETWEEN 0 AND 1),
  freeze_week_start DATE
);

-- 13. XP Events
CREATE TABLE xp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES enrollments(id) ON DELETE SET NULL,
  local_date DATE NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('day','bonus')),
  amount INTEGER NOT NULL CHECK (amount >= 0),
  UNIQUE (user_id, enrollment_id, local_date, kind)
);

-- 14. Squads
CREATE TABLE squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 30),
  owner_id UUID NOT NULL REFERENCES profiles(id),
  invite_code TEXT UNIQUE NOT NULL,
  challenge_id UUID REFERENCES challenges(id),
  max_members SMALLINT NOT NULL DEFAULT 10 CHECK (max_members BETWEEN 3 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 15. Squad Members
CREATE TABLE squad_members (
  squad_id UUID NOT NULL REFERENCES squads(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner','member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  PRIMARY KEY (squad_id, user_id)
);
CREATE UNIQUE INDEX one_active_squad ON squad_members(user_id) WHERE left_at IS NULL;

-- 16. Reactions
CREATE TABLE reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID NOT NULL REFERENCES squads(id) ON DELETE CASCADE,
  from_user UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  to_user UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_date DATE NOT NULL,
  emoji TEXT NOT NULL CHECK (emoji IN ('🔥','💪','👏','⚡')),
  CHECK (from_user <> to_user),
  UNIQUE (from_user, to_user, local_date, emoji)
);

-- 17. Push Subscriptions
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. Private Notes
CREATE TABLE private_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_date DATE NOT NULL,
  body TEXT NOT NULL CHECK (char_length(body) <= 1000),
  UNIQUE (user_id, local_date)
);

-- 19. Reports
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  squad_id UUID REFERENCES squads(id) ON DELETE SET NULL,
  target_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) <= 500),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
