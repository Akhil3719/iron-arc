-- Supabase Migration: 20261001000002_rpc_functions.sql
-- Core SECURITY DEFINER RPC functions for Habit & Discipline platform

--------------------------------------------------------------------------------
-- 1. RECOMPUTE DAY
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION recompute_day(
  p_enrollment_id UUID,
  p_local_date DATE
)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID;
  v_template_id UUID;
  v_rest_weekday SMALLINT;
  v_required_total INT := 0;
  v_required_done INT := 0;
  v_raw_xp INT := 0;
  v_xp_earned INT := 0;
  v_is_rest_day BOOLEAN := false;
  v_is_complete BOOLEAN := false;
  v_dow INT;
BEGIN
  -- Get enrollment & template info
  SELECT e.user_id, c.template_id, ct.rest_weekday
  INTO v_user_id, v_template_id, v_rest_weekday
  FROM enrollments e
  JOIN challenges c ON c.id = e.challenge_id
  JOIN challenge_templates ct ON ct.id = c.template_id
  WHERE e.id = p_enrollment_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Enrollment % not found', p_enrollment_id;
  END IF;

  -- Day of week: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  v_dow := EXTRACT(DOW FROM p_local_date)::INT;
  IF v_dow = v_rest_weekday THEN
    v_is_rest_day := true;
  END IF;

  -- Required tasks count for template
  SELECT COUNT(*)
  INTO v_required_total
  FROM template_tasks
  WHERE template_id = v_template_id AND is_required = true;

  -- Completed required tasks count for this day
  SELECT COUNT(*)
  INTO v_required_done
  FROM daily_checkins dc
  JOIN template_tasks tt ON tt.id = dc.task_id
  WHERE dc.enrollment_id = p_enrollment_id
    AND dc.local_date = p_local_date
    AND dc.is_done = true
    AND tt.is_required = true;

  -- Completion threshold: required_done / required_total >= 0.8 (if required_total > 0)
  IF v_required_total > 0 THEN
    IF (v_required_done::FLOAT / v_required_total::FLOAT) >= 0.8 THEN
      v_is_complete := true;
    END IF;
  ELSE
    v_is_complete := true;
  END IF;

  -- Raw XP earned from completed tasks
  SELECT COALESCE(SUM(tt.xp), 0)
  INTO v_raw_xp
  FROM daily_checkins dc
  JOIN template_tasks tt ON tt.id = dc.task_id
  WHERE dc.enrollment_id = p_enrollment_id
    AND dc.local_date = p_local_date
    AND dc.is_done = true;

  -- Cap daily task XP at 100 + add 20 completion bonus if day complete
  IF v_raw_xp > 100 THEN
    v_raw_xp := 100;
  END IF;

  v_xp_earned := v_raw_xp + (CASE WHEN v_is_complete THEN 20 ELSE 0 END);

  -- Upsert day_summaries
  INSERT INTO day_summaries (
    enrollment_id, user_id, local_date, required_total, required_done, is_rest_day, is_complete, xp_earned
  ) VALUES (
    p_enrollment_id, v_user_id, p_local_date, v_required_total, v_required_done, v_is_rest_day, v_is_complete, v_xp_earned
  )
  ON CONFLICT (enrollment_id, local_date) DO UPDATE SET
    required_total = EXCLUDED.required_total,
    required_done = EXCLUDED.required_done,
    is_rest_day = EXCLUDED.is_rest_day,
    is_complete = EXCLUDED.is_complete,
    xp_earned = EXCLUDED.xp_earned;

  -- Upsert xp_events row for this day
  INSERT INTO xp_events (
    user_id, enrollment_id, local_date, kind, amount
  ) VALUES (
    v_user_id, p_enrollment_id, p_local_date, 'day', v_xp_earned
  )
  ON CONFLICT (user_id, enrollment_id, local_date, kind) DO UPDATE SET
    amount = EXCLUDED.amount;

  -- Update profiles.total_xp
  UPDATE profiles
  SET total_xp = (
    SELECT COALESCE(SUM(amount), 0) FROM xp_events WHERE user_id = v_user_id
  )
  WHERE id = v_user_id;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 2. RECOMPUTE STREAK
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION recompute_streak(
  p_user_id UUID
)
RETURNS VOID AS $$
DECLARE
  r RECORD;
  v_current_streak INT := 0;
  v_longest_streak INT := 0;
  v_last_date DATE := NULL;
  v_freezes_left INT := 1;
  v_freeze_week_start DATE := NULL;
  v_curr_week_start DATE;
BEGIN
  -- Walk through all day_summaries for the user's active enrollment in chronological order
  FOR r IN (
    SELECT ds.local_date, ds.is_complete, ds.is_rest_day
    FROM day_summaries ds
    JOIN enrollments e ON e.id = ds.enrollment_id
    WHERE ds.user_id = p_user_id AND e.status = 'active'
    ORDER BY ds.local_date ASC
  ) LOOP
    -- Compute week start (Monday) for local_date
    v_curr_week_start := date_trunc('week', r.local_date)::DATE;
    
    -- Reset weekly freeze allowance if entering a new week
    IF v_freeze_week_start IS NULL OR v_curr_week_start > v_freeze_week_start THEN
      v_freeze_week_start := v_curr_week_start;
      v_freezes_left := 1;
    END IF;

    IF r.is_rest_day THEN
      -- Rest day: neither increments nor breaks the streak
      NULL;
    ELSIF r.is_complete THEN
      v_current_streak := v_current_streak + 1;
      v_last_date := r.local_date;
    ELSE
      -- Missed day: check if a freeze is available in this week
      IF v_freezes_left > 0 THEN
        v_freezes_left := v_freezes_left - 1;
        -- Freeze preserves streak!
      ELSE
        v_current_streak := 0;
      END IF;
    END IF;

    IF v_current_streak > v_longest_streak THEN
      v_longest_streak := v_current_streak;
    END IF;
  END LOOP;

  -- Upsert streaks table
  INSERT INTO streaks (
    user_id, current_streak, longest_streak, last_counted_date, freezes_available, freeze_week_start
  ) VALUES (
    p_user_id, v_current_streak, v_longest_streak, v_last_date, v_freezes_left, v_freeze_week_start
  )
  ON CONFLICT (user_id) DO UPDATE SET
    current_streak = EXCLUDED.current_streak,
    longest_streak = EXCLUDED.longest_streak,
    last_counted_date = EXCLUDED.last_counted_date,
    freezes_available = EXCLUDED.freezes_available,
    freeze_week_start = EXCLUDED.freeze_week_start;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 3. SUBMIT CHECKIN BATCH
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION submit_checkin_batch(
  events JSONB
)
RETURNS JSONB AS $$
DECLARE
  v_caller_id UUID;
  v_elem JSONB;
  v_event_id UUID;
  v_enrollment_id UUID;
  v_task_id UUID;
  v_local_date DATE;
  v_action TEXT;
  v_client_ts TIMESTAMPTZ;
  v_device_id TEXT;
  
  v_user_tz TEXT;
  v_today_user DATE;
  v_yesterday_user DATE;
  v_now TIMESTAMPTZ := now();
  v_clamped_client_ts TIMESTAMPTZ;
  
  v_existing_event_id UUID;
  v_existing_state_ts TIMESTAMPTZ;
  v_enrolled_user UUID;
  v_result TEXT;
  v_reject_reason TEXT;
  v_results JSONB := '[]'::JSONB;
  
  v_affected_enrollments UUID[] := ARRAY[]::UUID[];
  v_affected_dates DATE[] := ARRAY[]::DATE[];
  v_aff_len INT := 0;
  i INT;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get user timezone
  SELECT COALESCE(timezone, 'Asia/Kolkata') INTO v_user_tz
  FROM profiles WHERE id = v_caller_id;

  -- Calculate user's today and yesterday
  v_today_user := (v_now AT TIME ZONE COALESCE(v_user_tz, 'Asia/Kolkata'))::DATE;
  v_yesterday_user := v_today_user - INTERVAL '1 day';

  FOR v_elem IN SELECT * FROM jsonb_array_elements(events) LOOP
    v_event_id := (v_elem->>'event_id')::UUID;
    v_enrollment_id := (v_elem->>'enrollment_id')::UUID;
    v_task_id := (v_elem->>'task_id')::UUID;
    v_local_date := (v_elem->>'local_date')::DATE;
    v_action := v_elem->>'action';
    v_client_ts := (v_elem->>'client_ts')::TIMESTAMPTZ;
    v_device_id := COALESCE(v_elem->>'device_id', 'unknown');
    v_result := NULL;
    v_reject_reason := NULL;

    -- 1. Idempotency Check
    SELECT event_id INTO v_existing_event_id
    FROM checkin_events WHERE event_id = v_event_id;

    IF v_existing_event_id IS NOT NULL THEN
      v_result := 'duplicate';
    ELSE
      -- 2. Validate enrollment ownership
      SELECT user_id INTO v_enrolled_user
      FROM enrollments WHERE id = v_enrollment_id AND status = 'active';

      IF v_enrolled_user IS NULL OR v_enrolled_user <> v_caller_id THEN
        v_result := 'rejected';
        v_reject_reason := 'invalid_enrollment';
      -- 3. Date Window check
      ELSIF v_local_date < v_yesterday_user THEN
        v_result := 'rejected';
        v_reject_reason := 'too_old';
      ELSIF v_local_date > v_today_user AND (v_client_ts > v_now + INTERVAL '5 minutes') THEN
        v_result := 'rejected';
        v_reject_reason := 'future_date';
      ELSE
        -- 4. Clock Skew Guard (if > 24h away from received_at, clamp)
        IF ABS(EXTRACT(EPOCH FROM (v_client_ts - v_now))) > 86400 THEN
          v_clamped_client_ts := v_now;
        ELSE
          v_clamped_client_ts := v_client_ts;
        END IF;

        -- 5. Conflict Resolution: Latest client_ts wins
        SELECT state_client_ts INTO v_existing_state_ts
        FROM daily_checkins
        WHERE enrollment_id = v_enrollment_id AND task_id = v_task_id AND local_date = v_local_date;

        IF v_existing_state_ts IS NOT NULL AND v_existing_state_ts > v_clamped_client_ts THEN
          v_result := 'stale';
        ELSE
          -- Apply update
          INSERT INTO daily_checkins (
            enrollment_id, user_id, task_id, local_date, is_done, state_client_ts, last_event_id
          ) VALUES (
            v_enrollment_id, v_caller_id, v_task_id, v_local_date, (v_action = 'set_done'), v_clamped_client_ts, v_event_id
          )
          ON CONFLICT (enrollment_id, task_id, local_date) DO UPDATE SET
            is_done = EXCLUDED.is_done,
            state_client_ts = EXCLUDED.state_client_ts,
            last_event_id = EXCLUDED.last_event_id,
            updated_at = now();

          v_result := 'applied';
        END IF;
      END IF;

      -- Insert event audit row
      INSERT INTO checkin_events (
        event_id, user_id, enrollment_id, task_id, local_date, action, client_ts, device_id, result, reject_reason
      ) VALUES (
        v_event_id, v_caller_id, v_enrollment_id, v_task_id, v_local_date, v_action, v_client_ts, v_device_id, v_result, v_reject_reason
      );

      -- Track affected enrollment & date for recomputation
      IF v_result = 'applied' OR v_result = 'stale' THEN
        IF NOT (v_enrollment_id = ANY(v_affected_enrollments) AND v_local_date = ANY(v_affected_dates)) THEN
          v_affected_enrollments := array_append(v_affected_enrollments, v_enrollment_id);
          v_affected_dates := array_append(v_affected_dates, v_local_date);
        END IF;
      END IF;

    END IF;

    v_results := v_results || jsonb_build_object(
      'event_id', v_event_id,
      'result', v_result,
      'reject_reason', v_reject_reason
    );
  END LOOP;

  -- Safe check for array length before loop
  v_aff_len := COALESCE(array_length(v_affected_enrollments, 1), 0);
  IF v_aff_len > 0 THEN
    FOR i IN 1..v_aff_len LOOP
      PERFORM recompute_day(v_affected_enrollments[i], v_affected_dates[i]);
    END LOOP;
    PERFORM recompute_streak(v_caller_id);
  END IF;

  RETURN jsonb_build_object(
    'event_results', v_results,
    'streak', (SELECT to_jsonb(s.*) FROM streaks s WHERE s.user_id = v_caller_id)
  );

END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 4. SQUAD DAILY STATUS
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION squad_daily_status(
  p_squad_id UUID,
  p_local_date DATE
)
RETURNS TABLE (
  user_id UUID,
  display_name TEXT,
  is_complete BOOLEAN,
  is_rest_day BOOLEAN
) AS $$
BEGIN
  -- Security check: caller must be active member of squad
  IF NOT EXISTS (
    SELECT 1 FROM squad_members
    WHERE squad_id = p_squad_id AND squad_members.user_id = auth.uid() AND left_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Not authorized: must be an active squad member';
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    p.display_name,
    COALESCE(ds.is_complete, false) AS is_complete,
    COALESCE(ds.is_rest_day, false) AS is_rest_day
  FROM squad_members sm
  JOIN profiles p ON p.id = sm.user_id
  LEFT JOIN enrollments e ON e.user_id = p.id AND e.status = 'active'
  LEFT JOIN day_summaries ds ON ds.enrollment_id = e.id AND ds.local_date = p_local_date
  WHERE sm.squad_id = p_squad_id AND sm.left_at IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 5. JOIN SQUAD BY CODE
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION join_squad_by_code(
  p_code TEXT
)
RETURNS UUID AS $$
DECLARE
  v_caller_id UUID;
  v_squad_id UUID;
  v_max_members INT;
  v_curr_count INT;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Find squad by code
  SELECT id, max_members INTO v_squad_id, v_max_members
  FROM squads
  WHERE invite_code = p_code AND deleted_at IS NULL;

  IF v_squad_id IS NULL THEN
    RAISE EXCEPTION 'Squad not found or invalid invite code';
  END IF;

  -- Check if user is already in an active squad
  IF EXISTS (
    SELECT 1 FROM squad_members WHERE user_id = v_caller_id AND left_at IS NULL
  ) THEN
    RAISE EXCEPTION 'User already belongs to an active squad';
  END IF;

  -- Check current active squad member count
  SELECT COUNT(*) INTO v_curr_count
  FROM squad_members WHERE squad_id = v_squad_id AND left_at IS NULL;

  IF v_curr_count >= v_max_members THEN
    RAISE EXCEPTION 'Squad is full (maximum % members allowed)', v_max_members;
  END IF;

  -- Join squad
  INSERT INTO squad_members (squad_id, user_id, role)
  VALUES (v_squad_id, v_caller_id, 'member');

  RETURN v_squad_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 6. EXPORT MY DATA
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION export_my_data()
RETURNS JSONB AS $$
DECLARE
  v_caller_id UUID;
  v_data JSONB;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT jsonb_build_object(
    'profile', (SELECT to_jsonb(p.*) FROM profiles p WHERE p.id = v_caller_id),
    'consents', (SELECT jsonb_agg(to_jsonb(c.*)) FROM consents c WHERE c.user_id = v_caller_id),
    'enrollments', (SELECT jsonb_agg(to_jsonb(e.*)) FROM enrollments e WHERE e.user_id = v_caller_id),
    'checkins', (SELECT jsonb_agg(to_jsonb(dc.*)) FROM daily_checkins dc WHERE dc.user_id = v_caller_id),
    'summaries', (SELECT jsonb_agg(to_jsonb(ds.*)) FROM day_summaries ds WHERE ds.user_id = v_caller_id),
    'streaks', (SELECT to_jsonb(s.*) FROM streaks s WHERE s.user_id = v_caller_id),
    'xp_events', (SELECT jsonb_agg(to_jsonb(x.*)) FROM xp_events x WHERE x.user_id = v_caller_id),
    'squads', (SELECT jsonb_agg(to_jsonb(sm.*)) FROM squad_members sm WHERE sm.user_id = v_caller_id),
    'private_notes', (SELECT jsonb_agg(to_jsonb(pn.*)) FROM private_notes pn WHERE pn.user_id = v_caller_id),
    'push_subscriptions', (SELECT jsonb_agg(to_jsonb(ps.*)) FROM push_subscriptions ps WHERE ps.user_id = v_caller_id)
  ) INTO v_data;

  RETURN v_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 7. DELETE MY ACCOUNT
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION delete_my_account()
RETURNS VOID AS $$
DECLARE
  v_caller_id UUID;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Delete personal records
  DELETE FROM push_subscriptions WHERE user_id = v_caller_id;
  DELETE FROM private_notes WHERE user_id = v_caller_id;
  DELETE FROM reactions WHERE from_user = v_caller_id OR to_user = v_caller_id;
  DELETE FROM squad_members WHERE user_id = v_caller_id;
  DELETE FROM checkin_events WHERE user_id = v_caller_id;
  DELETE FROM daily_checkins WHERE user_id = v_caller_id;
  DELETE FROM day_summaries WHERE user_id = v_caller_id;
  DELETE FROM xp_events WHERE user_id = v_caller_id;
  DELETE FROM streaks WHERE user_id = v_caller_id;
  DELETE FROM enrollments WHERE user_id = v_caller_id;
  DELETE FROM consents WHERE user_id = v_caller_id;
  
  -- Soft delete profile or remove
  DELETE FROM profiles WHERE id = v_caller_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
