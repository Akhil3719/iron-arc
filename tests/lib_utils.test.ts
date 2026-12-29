import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getLocalDate,
  getDayOfWeek,
  isRestDay,
  checkSleepDuration,
} from '../src/lib/dateUtils';
import {
  addEventToOutbox,
  getOutboxEvents,
  removeEventsFromOutbox,
  flushOutbox,
  clearMemoryOutboxForTesting,
  type CheckinEvent,
} from '../src/lib/outbox';
import { translations, getTranslation } from '../src/lib/i18n';

describe('dateUtils', () => {
  it('formats local dates for valid timezones and falls back to UTC on invalid timezone', () => {
    // 2026-12-28 20:00 UTC is 2026-12-29 01:30 IST (+05:30)
    const utcMoment = new Date('2026-12-28T20:00:00.000Z');
    expect(getLocalDate('Asia/Kolkata', utcMoment)).toBe('2026-12-29');
    expect(getLocalDate('UTC', utcMoment)).toBe('2026-12-28');
    expect(getLocalDate('Invalid/Zone', utcMoment)).toBe('2026-12-28');
  });

  it('rejects invalid Date instances in getLocalDate', () => {
    expect(() => getLocalDate('Asia/Kolkata', new Date('not-a-date'))).toThrow(RangeError);
  });

  it('computes weekday and rest day accurately and rejects impossible calendar dates', () => {
    // 2026-12-27 is Sunday (0), 2026-12-28 is Monday (1)
    expect(getDayOfWeek('2026-12-27')).toBe(0);
    expect(getDayOfWeek('2026-12-28')).toBe(1);
    expect(isRestDay('2026-12-27', 0)).toBe(true);
    expect(isRestDay('2026-12-28', 0)).toBe(false);

    // Reject malformed or rollover dates (e.g. Feb 30, month 13)
    expect(() => getDayOfWeek('2026-02-30')).toThrow(RangeError);
    expect(() => getDayOfWeek('2026-13-01')).toThrow(RangeError);
    expect(() => getDayOfWeek('bad-date')).toThrow(RangeError);
    expect(() => isRestDay('2026-12-27', 7)).toThrow(RangeError);
  });

  it('evaluates sleep duration including overnight wrap and invalid time fallback', () => {
    expect(checkSleepDuration('05:00', '22:00')).toEqual({
      durationHours: 7,
      isUnderSevenHours: false,
    });

    const shortSleep = checkSleepDuration('05:30', '23:30');
    expect(shortSleep.durationHours).toBe(6);
    expect(shortSleep.isUnderSevenHours).toBe(true);
    expect(shortSleep.suggestion).toBeTruthy();

    // Same-day daytime nap / late wake
    expect(checkSleepDuration('07:30', '00:00').durationHours).toBe(7.5);

    // Malformed / empty input must not yield NaN
    expect(checkSleepDuration('', '22:00')).toEqual({
      durationHours: 8,
      isUnderSevenHours: false,
    });
    expect(checkSleepDuration('25:99', '22:00')).toEqual({
      durationHours: 8,
      isUnderSevenHours: false,
    });
  });
});

describe('outbox memory fallback & sync batching', () => {
  beforeEach(() => {
    clearMemoryOutboxForTesting();
  });

  it('validates inputs and isolates outbox events per user in chronological order', async () => {
    await expect(
      addEventToOutbox('', 'enr-1', 'task-1', '2026-12-29', 'set_done')
    ).rejects.toThrow();

    await expect(
      addEventToOutbox('user-a', 'enr-1', 'task-1', '2026-02-30', 'set_done')
    ).rejects.toThrow(RangeError);

    const e1 = await addEventToOutbox('user-a', 'enr-1', 'task-1', '2026-12-29', 'set_done');
    const e2 = await addEventToOutbox('user-b', 'enr-2', 'task-1', '2026-12-29', 'set_done');
    const e3 = await addEventToOutbox('user-a', 'enr-1', 'task-2', '2026-12-29', 'set_undone');

    const userAEvents = await getOutboxEvents('user-a');
    expect(userAEvents.map((e) => e.event_id)).toEqual([e1.event_id, e3.event_id]);

    const userBEvents = await getOutboxEvents('user-b');
    expect(userBEvents.map((e) => e.event_id)).toEqual([e2.event_id]);

    await removeEventsFromOutbox([e1.event_id]);
    const remainingA = await getOutboxEvents('user-a');
    expect(remainingA.map((e) => e.event_id)).toEqual([e3.event_id]);
  });

  it('flushes at most 50 events, handles rejected/too_old notifications, and retains events on network error', async () => {
    for (let i = 0; i < 55; i++) {
      await addEventToOutbox('user-batch', 'enr-1', `task-${i}`, '2026-12-29', 'set_done');
    }

    const notifications: string[] = [];
    const seenBatchSizes: number[] = [];

    const firstFlush = await flushOutbox(
      'user-batch',
      async (batch: CheckinEvent[]) => {
        seenBatchSizes.push(batch.length);
        return {
          event_results: batch.map((ev, idx) => {
            if (idx === 0) return { event_id: ev.event_id, result: 'rejected', reject_reason: 'too_old' };
            if (idx === 1) return { event_id: ev.event_id, result: 'duplicate' };
            return { event_id: ev.event_id, result: 'applied' };
          }),
        };
      },
      (msg) => notifications.push(msg)
    );

    expect(seenBatchSizes).toEqual([50]);
    expect(firstFlush).toEqual({ syncedCount: 50, pendingCount: 5 });
    expect(notifications).toEqual(['That day is too old to update']);

    // Simulate network failure on remaining 5 events
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const failedFlush = await flushOutbox('user-batch', async () => {
      throw new Error('offline');
    });
    warnSpy.mockRestore();

    expect(failedFlush).toEqual({ syncedCount: 0, pendingCount: 5 });
    expect((await getOutboxEvents('user-batch')).length).toBe(5);
  });

  it('coalesces concurrent flushOutbox calls for the same user', async () => {
    await addEventToOutbox('user-lock', 'enr-1', 'task-1', '2026-12-29', 'set_done');
    let rpcCalls = 0;

    const sendRpc = async (batch: CheckinEvent[]) => {
      rpcCalls++;
      await new Promise((r) => setTimeout(r, 20));
      return {
        event_results: batch.map((ev) => ({ event_id: ev.event_id, result: 'applied' as const })),
      };
    };

    const [r1, r2] = await Promise.all([
      flushOutbox('user-lock', sendRpc),
      flushOutbox('user-lock', sendRpc),
    ]);

    expect(rpcCalls).toBe(1);
    expect(r1).toEqual({ syncedCount: 1, pendingCount: 0 });
    expect(r2).toEqual({ syncedCount: 1, pendingCount: 0 });
  });
});

describe('i18n dictionary parity', () => {
  it('provides non-empty Hindi translations for every English key', () => {
    const enKeys = Object.keys(translations.en) as Array<keyof typeof translations.en>;
    for (const key of enKeys) {
      expect(getTranslation('en', key)).toBeTruthy();
      expect(translations.hi[key]).toBeTruthy();
      expect(getTranslation('hi', key)).toBe(translations.hi[key]);
    }
  });
});
