# OFFLINE SYNC POLICY + STREAK / XP RULES

Principle: the client sends EVENTS (what the user did). The server owns all STATE (summaries, streaks, XP). Derived values are always recomputable from check-ins, so a replay, retry or duplicate can never corrupt them.

## 1. Client outbox (IndexedDB)
- Key the outbox by `user_id`. If a different user signs in on the same device, never flush the previous user's queue.
- Each event: `{ event_id (uuid v4), enrollment_id, task_id, local_date, action: 'set_done'|'set_undone', client_ts, device_id, schema_version }`.
- `local_date` is computed on the client in the user's timezone AT THE TIME of the action and stored in the event. Later timezone changes affect only future events.
- UI updates optimistically from local state; show a subtle pending/synced indicator per day.
- Flush triggers: `online` event, app open/focus, Background Sync where supported (fallback to the first two on iOS/Safari), and after each check-in when online.
- Send in batches (max 50). Retry with exponential backoff (1s, 2s, 4s ... cap 5 min). Persist across reloads.
- Expired session while offline: keep the queue, re-auth, then flush.

## 2. Server: `submit_checkin_batch`
Process events in `client_ts` order per (enrollment, task, local_date). For each event:
1. **Idempotency**: if `event_id` already exists in `checkin_events`, return `duplicate`; change nothing.
2. **Validate**: user owns the enrollment and it is active; task belongs to the challenge's template; `local_date` is within the challenge window.
3. **Date window**: allow `local_date` = today or yesterday in the user's profile timezone (grace for late-night/offline use). Reject future dates (allow a 5-minute clock tolerance) and anything older than yesterday with `reject_reason = 'too_old'`.
4. **Conflict policy** (per enrollment/task/day): the event with the latest `client_ts` wins. Compare against `daily_checkins.state_client_ts`; if the incoming event is older, record it as `stale` and keep current state. Ties: the event received later wins. `set_done` and `set_undone` are both legitimate events, so a user can undo offline and it will be respected.
5. **Clock skew guard**: if `client_ts` is more than 24h away from server `received_at`, clamp it to `received_at` for ordering purposes and note it in the event row.
6. Upsert `daily_checkins`, insert the `checkin_events` row with its result.
7. After the batch, call `recompute_day` for each affected (enrollment, date), then `recompute_streak` once per affected user.
8. Return a per-event result: `applied | duplicate | stale | rejected(reason)` plus the fresh day summary and streak so the client can reconcile.

Client handling of results: remove `applied`, `duplicate` and `stale` events from the outbox; for `rejected`, remove the event and show a calm message ("That day is too old to update"), then refetch the day.
Partial failure is normal: one bad event must never block the rest of the batch.

## 3. Caching
- API reads: network-first with short cache fallback. Static assets: stale-while-revalidate with versioned cache names. Never cache auth responses.
- Service worker updates: prompt "New version available, refresh" without losing the outbox.
- Squad leaderboards show server-confirmed data only (realtime), never optimistic values from other users.

## 4. Day, streak and XP rules (constants in one config file)
- **Day boundary**: user's local timezone (default Asia/Kolkata).
- **Required tasks**: tasks with `is_required = true`.
- **Day complete**: required_done / required_total >= 0.8 (constant `COMPLETE_THRESHOLD`).
- **Rest day** (`rest_weekday` of the template): tasks optional; the day neither increments nor breaks the streak.
- **Streak**: counts consecutive complete days; rest days are skipped (they don't count and don't break).
- **Freeze**: one per week (week starts Monday local). If exactly one non-rest day is missed and a freeze is available, use it automatically and keep the streak. Freeze availability refills each Monday. `recompute_streak` must apply this deterministically from `day_summaries`.
- **XP**: per day, XP = sum of xp of completed tasks, capped at `DAILY_XP_CAP = 100`, plus `COMPLETE_BONUS = 20` if the day is complete. Stored as one deterministic `xp_events` row per (user, enrollment, date, kind) that recompute overwrites. `profiles.total_xp` = sum of xp_events. Undoing a task lowers that day's XP accordingly; XP is never double-counted.
- **Ranks by total XP** (tunable): Recruit 0, Warrior 500, Commander 2000, Titan 6000, Legend 15000. Rank never decreases visually without an explanatory message; since XP only drops through undo within the 2-day window, treat rank-down as an edge case and test it.
- Check-ins are self-reported (state this honestly in the product; no fake verification).

## 5. Required sync tests
1. Same batch sent twice: identical final state, second response all `duplicate`.
2. Offline on two devices, conflicting set_done/set_undone: latest `client_ts` wins on both after sync.
3. Event dated 3 days ago: `rejected too_old`, other events in the batch still applied.
4. Future-dated event: rejected.
5. Timezone change mid-challenge: old events keep their stored `local_date`.
6. Undo after XP awarded: total_xp and rank recalculate correctly.
7. Missed day with freeze available keeps streak; a second miss in the same week breaks it.
8. Rest day neither increments nor breaks the streak.
9. User B signs in on a device holding user A's outbox: A's events are not sent.
10. Network drops mid-batch: retry is safe (idempotent).
