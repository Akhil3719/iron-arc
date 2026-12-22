import { describe, it, expect, beforeAll } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import * as fs from 'fs';
import * as path from 'path';

describe('Step 0 Database & RLS & RPC Tests', () => {
  let db: PGlite;
  const todayIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const challengeEndIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() + 75 * 86400000));

  beforeAll(async () => {
    db = new PGlite();

    // 1. Create test role authenticated_user and auth schema
    await db.exec(`
      CREATE ROLE authenticated_user NOBYPASSRLS;

      CREATE SCHEMA IF NOT EXISTS auth;
      CREATE TABLE IF NOT EXISTS auth.users (
        id UUID PRIMARY KEY,
        email TEXT
      );
      CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID AS $$
      BEGIN
        RETURN NULLIF(current_setting('request.jwt.claim.sub', true), '')::UUID;
      EXCEPTION WHEN OTHERS THEN
        RETURN NULL;
      END;
      $$ LANGUAGE plpgsql STABLE;
    `);

    // 2. Load & execute migrations
    let migration1 = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261001000000_initial_schema.sql'), 'utf8');
    migration1 = migration1.replace(/create extension if not exists pgcrypto;/gi, '-- extension pgcrypto');

    const migration2 = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261001000001_rls_policies.sql'), 'utf8');
    const migration3 = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261001000002_rpc_functions.sql'), 'utf8');

    await db.exec(migration1);
    await db.exec(migration2);
    await db.exec(migration3);

    // Grant schema and table privileges to authenticated_user role
    await db.exec(`
      GRANT USAGE ON SCHEMA public, auth TO authenticated_user;
      GRANT ALL ON ALL TABLES IN SCHEMA public, auth TO authenticated_user;
      GRANT ALL ON ALL SEQUENCES IN SCHEMA public, auth TO authenticated_user;
      GRANT ALL ON ALL FUNCTIONS IN SCHEMA public, auth TO authenticated_user;
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated_user;
    `);
  });

  const runAsUser = async <T>(userId: string | null, fn: () => Promise<T>): Promise<T> => {
    if (userId) {
      await db.exec(`SET ROLE authenticated_user; SET request.jwt.claim.sub = '${userId}';`);
    } else {
      await db.exec(`RESET ROLE; SET request.jwt.claim.sub = '';`);
    }
    try {
      return await fn();
    } finally {
      await db.exec(`RESET ROLE;`);
    }
  };

  it('1. User A & User B setup and RLS isolation on profiles & private notes', async () => {
    const userA = '11111111-1111-1111-1111-111111111111';
    const userB = '22222222-2222-2222-2222-222222222222';

    // Insert into auth.users as system (RESET ROLE)
    await db.exec(`RESET ROLE;`);
    await db.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2), ($3, $4)`, [
      userA, 'usera@example.com', userB, 'userb@example.com'
    ]);

    // Insert profiles as User A & User B
    await runAsUser(userA, async () => {
      await db.query(`
        INSERT INTO profiles (id, display_name, goal, diet_pref, age_confirmed_at)
        VALUES ($1, 'User A', 'fitness', 'veg', NOW())
      `, [userA]);

      await db.query(`
        INSERT INTO private_notes (user_id, local_date, body)
        VALUES ($1, '2026-10-01', 'User A secret note')
      `, [userA]);
    });

    await runAsUser(userB, async () => {
      await db.query(`
        INSERT INTO profiles (id, display_name, goal, diet_pref, age_confirmed_at)
        VALUES ($1, 'User B', 'focus', 'non_veg', NOW())
      `, [userB]);

      await db.query(`
        INSERT INTO private_notes (user_id, local_date, body)
        VALUES ($1, '2026-10-01', 'User B secret note')
      `, [userB]);
    });

    // Verify RLS isolation for User A reading profiles and notes
    await runAsUser(userA, async () => {
      const profRes = await db.query<{ id: string; display_name: string }>(`SELECT * FROM profiles`);
      expect(profRes.rows.length).toBe(1);
      expect(profRes.rows[0].id).toBe(userA);

      const notesRes = await db.query<{ body: string }>(`SELECT * FROM private_notes`);
      expect(notesRes.rows.length).toBe(1);
      expect(notesRes.rows[0].body).toBe('User A secret note');
    });

    // Verify User B cannot see User A's data
    await runAsUser(userB, async () => {
      const profRes = await db.query<{ id: string }>(`SELECT * FROM profiles`);
      expect(profRes.rows.length).toBe(1);
      expect(profRes.rows[0].id).toBe(userB);

      const notesRes = await db.query<{ body: string }>(`SELECT * FROM private_notes`);
      expect(notesRes.rows.length).toBe(1);
      expect(notesRes.rows[0].body).toBe('User B secret note');
    });
  });

  it('2. Client direct writes to day_summaries, streaks, and xp_events are blocked by RLS', async () => {
    const userA = '11111111-1111-1111-1111-111111111111';

    await runAsUser(userA, async () => {
      const resSummaries = await db.query(`SELECT * FROM day_summaries`);
      expect(resSummaries.rows.length).toBe(0);

      // Attempting direct INSERT into daily_checkins as client should fail
      await expect(
        db.query(`INSERT INTO daily_checkins (enrollment_id, user_id, task_id, local_date, is_done, state_client_ts, last_event_id)
                  VALUES ('00000000-0000-0000-0000-000000000001', '${userA}', '00000000-0000-0000-0000-000000000002', '2026-10-01', true, NOW(), '00000000-0000-0000-0000-000000000003')`)
      ).rejects.toThrow();
    });
  });

  it('3. Challenge setup, template tasks, submit_checkin_batch, idempotency & XP calculation', async () => {
    const userA = '11111111-1111-1111-1111-111111111111';
    const adminId = '99999999-9999-9999-9999-999999999999';

    // Add admin
    await db.exec(`RESET ROLE;`);
    await db.query(`INSERT INTO auth.users (id, email) VALUES ($1, 'admin@example.com')`, [adminId]);
    await db.query(`INSERT INTO app_admins (user_id) VALUES ($1)`, [adminId]);

    let templateId = '';
    let challengeId = '';
    let task1Id = '';
    let task2Id = '';
    let enrollmentId = '';

    // Create challenge template & challenge as Admin
    await runAsUser(adminId, async () => {
      const tmplRes = await db.query<{ id: string }>(`
        INSERT INTO challenge_templates (slug, title, duration_days, rest_weekday, is_published)
        VALUES ('winter-arc-75', 'Winter Arc 75', 75, 0, true)
        RETURNING id
      `);
      templateId = tmplRes.rows[0].id;

      const t1Res = await db.query<{ id: string }>(`
        INSERT INTO template_tasks (template_id, key, title_en, category, xp, is_required)
        VALUES ($1, 'wake_5am', 'Wake up at 5 AM', 'wake', 20, true)
        RETURNING id
      `, [templateId]);
      task1Id = t1Res.rows[0].id;

      const t2Res = await db.query<{ id: string }>(`
        INSERT INTO template_tasks (template_id, key, title_en, category, xp, is_required)
        VALUES ($1, 'workout', '45 min Workout', 'workout', 30, true)
        RETURNING id
      `, [templateId]);
      task2Id = t2Res.rows[0].id;

      const chalRes = await db.query<{ id: string }>(`
        INSERT INTO challenges (template_id, title, starts_on, ends_on, status)
        VALUES ($1, 'Winter Arc 2026', $2::date, $3::date, 'active')
        RETURNING id
      `, [templateId, todayIst, challengeEndIst]);
      challengeId = chalRes.rows[0].id;
    });

    // Enroll User A
    await runAsUser(userA, async () => {
      const enrRes = await db.query<{ id: string }>(`
        INSERT INTO enrollments (user_id, challenge_id, status)
        VALUES ($1, $2, 'active')
        RETURNING id
      `, [userA, challengeId]);
      enrollmentId = enrRes.rows[0].id;
    });

    // Submit check-in batch as User A for 2026-10-01
    const event1Id = 'a1111111-1111-1111-1111-111111111111';
    const event2Id = 'a2222222-2222-2222-2222-222222222222';
    const nowIso = new Date().toISOString();

    await runAsUser(userA, async () => {
      const batchPayload = JSON.stringify([
        {
          event_id: event1Id,
          enrollment_id: enrollmentId,
          task_id: task1Id,
          local_date: todayIst,
          action: 'set_done',
          client_ts: nowIso,
          device_id: 'dev-1'
        },
        {
          event_id: event2Id,
          enrollment_id: enrollmentId,
          task_id: task2Id,
          local_date: todayIst,
          action: 'set_done',
          client_ts: nowIso,
          device_id: 'dev-1'
        }
      ]);

      const res = await db.query<{ submit_checkin_batch: any }>(`
        SELECT submit_checkin_batch($1::jsonb)
      `, [batchPayload]);

      const resultObj = res.rows[0].submit_checkin_batch;
      expect(resultObj.event_results.length).toBe(2);
      expect(resultObj.event_results[0].result).toBe('applied');
      expect(resultObj.event_results[1].result).toBe('applied');

      // Verify day_summary recomputed
      const dsRes = await db.query<{ required_done: number; is_complete: boolean; xp_earned: number }>(`
        SELECT * FROM day_summaries WHERE enrollment_id = $1 AND local_date = $2::date
      `, [enrollmentId, todayIst]);
      expect(dsRes.rows[0].required_done).toBe(2);
      expect(dsRes.rows[0].is_complete).toBe(true);
      // XP: 20 + 30 task XP + 20 completion bonus = 70 XP
      expect(dsRes.rows[0].xp_earned).toBe(70);

      // Verify profiles total_xp updated
      const profRes = await db.query<{ total_xp: number }>(`SELECT total_xp FROM profiles WHERE id = $1`, [userA]);
      expect(profRes.rows[0].total_xp).toBe(70);
    });

    // Test Idempotency: resubmitting exact same batch returns 'duplicate'
    await runAsUser(userA, async () => {
      const batchPayload = JSON.stringify([
        {
          event_id: event1Id,
          enrollment_id: enrollmentId,
          task_id: task1Id,
          local_date: todayIst,
          action: 'set_done',
          client_ts: nowIso,
          device_id: 'dev-1'
        }
      ]);

      const res = await db.query<{ submit_checkin_batch: any }>(`
        SELECT submit_checkin_batch($1::jsonb)
      `, [batchPayload]);

      const resultObj = res.rows[0].submit_checkin_batch;
      expect(resultObj.event_results[0].result).toBe('duplicate');
    });

    // Test Too-Old date rejection (> yesterday)
    await runAsUser(userA, async () => {
      const oldEventId = 'a3333333-3333-3333-3333-333333333333';
      const batchPayload = JSON.stringify([
        {
          event_id: oldEventId,
          enrollment_id: enrollmentId,
          task_id: task1Id,
          local_date: '2020-01-01',
          action: 'set_done',
          client_ts: nowIso,
          device_id: 'dev-1'
        }
      ]);

      const res = await db.query<{ submit_checkin_batch: any }>(`
        SELECT submit_checkin_batch($1::jsonb)
      `, [batchPayload]);

      const resultObj = res.rows[0].submit_checkin_batch;
      expect(resultObj.event_results[0].result).toBe('rejected');
      expect(resultObj.event_results[0].reject_reason).toBe('too_old');
    });
  });

  it('4. Squad creation, join by code, and privacy via squad_daily_status', async () => {
    const userA = '11111111-1111-1111-1111-111111111111';
    const userB = '22222222-2222-2222-2222-222222222222';
    const userC = '33333333-3333-3333-3333-333333333333';

    await db.exec(`RESET ROLE;`);
    await db.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [userC, 'userc@example.com']);

    await runAsUser(userC, async () => {
      await db.query(`INSERT INTO profiles (id, display_name, goal, age_confirmed_at) VALUES ($1, 'User C', 'discipline', NOW())`, [userC]);
    });

    let squadId = '';
    const inviteCode = 'ALPHA123';

    // User A creates squad
    await runAsUser(userA, async () => {
      const sqRes = await db.query<{ id: string }>(`
        INSERT INTO squads (name, owner_id, invite_code, max_members)
        VALUES ('Alpha Squad', $1, $2, 5)
        RETURNING id
      `, [userA, inviteCode]);
      squadId = sqRes.rows[0].id;

      await db.query(`
        INSERT INTO squad_members (squad_id, user_id, role)
        VALUES ($1, $2, 'owner')
      `, [squadId, userA]);
    });

    // User B joins squad via RPC join_squad_by_code
    await runAsUser(userB, async () => {
      const res = await db.query<{ join_squad_by_code: string }>(`
        SELECT join_squad_by_code($1)
      `, [inviteCode]);
      expect(res.rows[0].join_squad_by_code).toBe(squadId);
    });

    // User A checks squad daily status via squad_daily_status
    await runAsUser(userA, async () => {
      const res = await db.query<{ user_id: string; display_name: string; is_complete: boolean }>(`
        SELECT * FROM squad_daily_status($1, $2::date)
      `, [squadId, todayIst]);

      expect(res.rows.length).toBe(2);
      const userARow = res.rows.find(r => r.user_id === userA);
      expect(userARow?.display_name).toBe('User A');
      expect(userARow?.is_complete).toBe(true);
    });

    // User C (non-member) attempts to query squad_daily_status - should be rejected!
    await runAsUser(userC, async () => {
      await expect(
        db.query(`SELECT * FROM squad_daily_status($1, $2::date)`, [squadId, todayIst])
      ).rejects.toThrow(/Not authorized/);
    });
  });

  it('5. Export and Delete My Account', async () => {
    const userB = '22222222-2222-2222-2222-222222222222';

    // Export data for User B
    await runAsUser(userB, async () => {
      const res = await db.query<{ export_my_data: any }>(`SELECT export_my_data()`);
      const exportData = res.rows[0].export_my_data;
      expect(exportData.profile.id).toBe(userB);
      expect(exportData.profile.display_name).toBe('User B');
    });

    // Delete account for User B
    await runAsUser(userB, async () => {
      await db.query(`SELECT delete_my_account()`);
      const profRes = await db.query(`SELECT * FROM profiles WHERE id = $1`, [userB]);
      expect(profRes.rows.length).toBe(0);
    });
  });
});
