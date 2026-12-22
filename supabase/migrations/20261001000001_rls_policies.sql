-- Supabase Migration: 20261001000001_rls_policies.sql
-- Row Level Security (RLS) policies for all tables

-- Enable RLS & FORCE RLS on all tables so owner queries are also evaluated against RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE app_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_admins FORCE ROW LEVEL SECURITY;

ALTER TABLE consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE consents FORCE ROW LEVEL SECURITY;

ALTER TABLE arcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE arcs FORCE ROW LEVEL SECURITY;

ALTER TABLE challenge_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_templates FORCE ROW LEVEL SECURITY;

ALTER TABLE template_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_tasks FORCE ROW LEVEL SECURITY;

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges FORCE ROW LEVEL SECURITY;

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments FORCE ROW LEVEL SECURITY;

ALTER TABLE daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checkins FORCE ROW LEVEL SECURITY;

ALTER TABLE checkin_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkin_events FORCE ROW LEVEL SECURITY;

ALTER TABLE day_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE day_summaries FORCE ROW LEVEL SECURITY;

ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks FORCE ROW LEVEL SECURITY;

ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events FORCE ROW LEVEL SECURITY;

ALTER TABLE squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE squads FORCE ROW LEVEL SECURITY;

ALTER TABLE squad_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE squad_members FORCE ROW LEVEL SECURITY;

ALTER TABLE reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reactions FORCE ROW LEVEL SECURITY;

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions FORCE ROW LEVEL SECURITY;

ALTER TABLE private_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_notes FORCE ROW LEVEL SECURITY;

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports FORCE ROW LEVEL SECURITY;

-- Helper function to check if caller is app admin
CREATE OR REPLACE FUNCTION is_app_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM app_admins WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Helper function to check if user is active member of squad
CREATE OR REPLACE FUNCTION is_active_squad_member(p_squad_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM squad_members
    WHERE squad_id = p_squad_id
      AND user_id = p_user_id
      AND left_at IS NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- 1. PROFILES
--------------------------------------------------------------------------------
CREATE POLICY profiles_all_own ON profiles
  FOR ALL USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

--------------------------------------------------------------------------------
-- 2. APP ADMINS
--------------------------------------------------------------------------------
CREATE POLICY app_admins_select ON app_admins
  FOR SELECT USING (auth.uid() = user_id OR is_app_admin());

--------------------------------------------------------------------------------
-- 3. CONSENTS
--------------------------------------------------------------------------------
CREATE POLICY consents_select_own ON consents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY consents_insert_own ON consents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 4. ARCS
--------------------------------------------------------------------------------
CREATE POLICY arcs_select ON arcs
  FOR SELECT USING (is_published = true OR is_app_admin());

CREATE POLICY arcs_admin_all ON arcs
  FOR ALL USING (is_app_admin());

--------------------------------------------------------------------------------
-- 5. CHALLENGE TEMPLATES
--------------------------------------------------------------------------------
CREATE POLICY challenge_templates_select ON challenge_templates
  FOR SELECT USING (is_published = true OR is_app_admin());

CREATE POLICY challenge_templates_admin_all ON challenge_templates
  FOR ALL USING (is_app_admin());

--------------------------------------------------------------------------------
-- 6. TEMPLATE TASKS
--------------------------------------------------------------------------------
CREATE POLICY template_tasks_select ON template_tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM challenge_templates ct
      WHERE ct.id = template_tasks.template_id
        AND (ct.is_published = true OR is_app_admin())
    )
  );

CREATE POLICY template_tasks_admin_all ON template_tasks
  FOR ALL USING (is_app_admin());

--------------------------------------------------------------------------------
-- 7. CHALLENGES
--------------------------------------------------------------------------------
CREATE POLICY challenges_select ON challenges
  FOR SELECT USING (status != 'cancelled' OR is_app_admin());

CREATE POLICY challenges_admin_all ON challenges
  FOR ALL USING (is_app_admin());

--------------------------------------------------------------------------------
-- 8. ENROLLMENTS
--------------------------------------------------------------------------------
CREATE POLICY enrollments_select_own ON enrollments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY enrollments_insert_own ON enrollments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY enrollments_update_own ON enrollments
  FOR UPDATE USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 9. DAILY CHECKINS (NO DIRECT WRITES BY CLIENT)
--------------------------------------------------------------------------------
CREATE POLICY daily_checkins_select_own ON daily_checkins
  FOR SELECT USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 10. CHECKIN EVENTS (NO DIRECT WRITES BY CLIENT)
--------------------------------------------------------------------------------
CREATE POLICY checkin_events_select_own ON checkin_events
  FOR SELECT USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 11. DAY SUMMARIES (NO DIRECT WRITES BY CLIENT)
--------------------------------------------------------------------------------
CREATE POLICY day_summaries_select_own ON day_summaries
  FOR SELECT USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 12. STREAKS (NO DIRECT WRITES BY CLIENT)
--------------------------------------------------------------------------------
CREATE POLICY streaks_select_own ON streaks
  FOR SELECT USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 13. XP EVENTS (NO DIRECT WRITES BY CLIENT)
--------------------------------------------------------------------------------
CREATE POLICY xp_events_select_own ON xp_events
  FOR SELECT USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 14. SQUADS
--------------------------------------------------------------------------------
CREATE POLICY squads_select_members ON squads
  FOR SELECT USING (
    owner_id = auth.uid() OR
    is_active_squad_member(squads.id, auth.uid())
  );

CREATE POLICY squads_insert_auth ON squads
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY squads_update_owner ON squads
  FOR UPDATE USING (auth.uid() = owner_id);

--------------------------------------------------------------------------------
-- 15. SQUAD MEMBERS
--------------------------------------------------------------------------------
CREATE POLICY squad_members_select ON squad_members
  FOR SELECT USING (
    is_active_squad_member(squad_members.squad_id, auth.uid())
  );

CREATE POLICY squad_members_insert ON squad_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY squad_members_update_self ON squad_members
  FOR UPDATE USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 16. REACTIONS
--------------------------------------------------------------------------------
CREATE POLICY reactions_select_squad ON reactions
  FOR SELECT USING (
    is_active_squad_member(reactions.squad_id, auth.uid())
  );

CREATE POLICY reactions_insert_member ON reactions
  FOR INSERT WITH CHECK (
    auth.uid() = from_user AND
    from_user <> to_user AND
    is_active_squad_member(squad_id, from_user) AND
    is_active_squad_member(squad_id, to_user)
  );

--------------------------------------------------------------------------------
-- 17. PUSH SUBSCRIPTIONS
--------------------------------------------------------------------------------
CREATE POLICY push_subscriptions_select_own ON push_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY push_subscriptions_insert_own ON push_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY push_subscriptions_delete_own ON push_subscriptions
  FOR DELETE USING (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 18. PRIVATE NOTES (STRICTLY OWNER ONLY)
--------------------------------------------------------------------------------
CREATE POLICY private_notes_all_own ON private_notes
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

--------------------------------------------------------------------------------
-- 19. REPORTS
--------------------------------------------------------------------------------
CREATE POLICY reports_select ON reports
  FOR SELECT USING (auth.uid() = reporter_id OR is_app_admin());

CREATE POLICY reports_insert ON reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY reports_update_admin ON reports
  FOR UPDATE USING (is_app_admin());
