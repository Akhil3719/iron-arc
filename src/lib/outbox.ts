/**
 * Client Offline Outbox (IndexedDB) Manager
 * Conforms strictly to docs/SYNC_AND_RULES.md
 */
import { getDayOfWeek } from './dateUtils';

export interface CheckinEvent {
  event_id: string; // UUID v4
  user_id: string;
  enrollment_id: string;
  task_id: string;
  local_date: string; // YYYY-MM-DD
  action: 'set_done' | 'set_undone';
  client_ts: string; // ISO string
  device_id: string;
  schema_version: number;
}

export interface SyncBatchResult {
  event_results: Array<{
    event_id: string;
    result: 'applied' | 'duplicate' | 'stale' | 'rejected';
    reject_reason?: string;
  }>;
  streak?: any;
}

const DB_NAME = 'IronArcOutboxDB';
const DB_VERSION = 1;
const STORE_NAME = 'outbox';
const MAX_BATCH_SIZE = 50;

const memoryFallbackOutbox = new Map<string, CheckinEvent>();
const inFlightFlushes = new Map<string, Promise<{ pendingCount: number; syncedCount: number }>>();

function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

function sortEventsChronologically(events: CheckinEvent[]): CheckinEvent[] {
  return [...events].sort((a, b) => {
    const timeA = Date.parse(a.client_ts);
    const timeB = Date.parse(b.client_ts);
    const safeA = Number.isNaN(timeA) ? 0 : timeA;
    const safeB = Number.isNaN(timeB) ? 0 : timeB;
    return safeA - safeB;
  });
}

function getDeviceId(): string {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'server';
  let id = localStorage.getItem('ironarc_device_id');
  if (!id) {
    id = 'dev-' + Math.random().toString(36).substring(2, 11) + '-' + Date.now();
    localStorage.setItem('ironarc_device_id', id);
  }
  return id;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'event_id' });
        store.createIndex('user_id', 'user_id', { unique: false });
        store.createIndex('client_ts', 'client_ts', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function clearMemoryOutboxForTesting(): void {
  memoryFallbackOutbox.clear();
}

export async function addEventToOutbox(
  userId: string,
  enrollmentId: string,
  taskId: string,
  localDate: string,
  action: 'set_done' | 'set_undone'
): Promise<CheckinEvent> {
  if (!userId.trim() || !enrollmentId.trim() || !taskId.trim()) {
    throw new Error('userId, enrollmentId, and taskId are required for outbox events');
  }
  // Validate YYYY-MM-DD format and calendar validity
  getDayOfWeek(localDate);

  const event: CheckinEvent = {
    event_id: generateEventId(),
    user_id: userId,
    enrollment_id: enrollmentId,
    task_id: taskId,
    local_date: localDate,
    action,
    client_ts: new Date().toISOString(),
    device_id: getDeviceId(),
    schema_version: 1,
  };

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(event);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      });
    } finally {
      db.close();
    }
  } catch (err) {
    memoryFallbackOutbox.set(event.event_id, event);
    if (typeof window !== 'undefined') {
      console.warn('Failed to store event in IndexedDB outbox, keeping in memory fallback:', err);
    }
  }

  return event;
}

export async function getOutboxEvents(userId: string): Promise<CheckinEvent[]> {
  if (!userId.trim()) return [];
  const memoryEvents = Array.from(memoryFallbackOutbox.values()).filter((e) => e.user_id === userId);

  try {
    const db = await openDatabase();
    try {
      const dbEvents = await new Promise<CheckinEvent[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const index = store.index('user_id');
        const req = index.getAll(IDBKeyRange.only(userId));

        req.onsuccess = () => resolve((req.result as CheckinEvent[]) || []);
        req.onerror = () => reject(req.error);
      });
      return sortEventsChronologically([...dbEvents, ...memoryEvents]);
    } finally {
      db.close();
    }
  } catch {
    return sortEventsChronologically(memoryEvents);
  }
}

export async function removeEventsFromOutbox(eventIds: string[]): Promise<void> {
  if (!eventIds.length) return;
  for (const id of eventIds) {
    memoryFallbackOutbox.delete(id);
  }

  try {
    const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        eventIds.forEach((id) => {
          store.delete(id);
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      });
    } finally {
      db.close();
    }
  } catch (err) {
    if (typeof window !== 'undefined') {
      console.warn('Error removing events from outbox:', err);
    }
  }
}

async function flushOutboxInternal(
  userId: string,
  sendBatchRpc: (events: CheckinEvent[]) => Promise<SyncBatchResult>,
  onNotifyRejection?: (msg: string) => void
): Promise<{ pendingCount: number; syncedCount: number }> {
  const events = await getOutboxEvents(userId);
  if (!events.length) return { pendingCount: 0, syncedCount: 0 };

  // Limit batch size to 50
  const batch = events.slice(0, MAX_BATCH_SIZE);
  const batchIds = new Set(batch.map((e) => e.event_id));

  try {
    const res = await sendBatchRpc(batch);
    const toRemove: string[] = [];

    if (res?.event_results) {
      res.event_results.forEach((item) => {
        if (!batchIds.has(item.event_id)) return;
        if (item.result === 'applied' || item.result === 'duplicate' || item.result === 'stale') {
          toRemove.push(item.event_id);
        } else if (item.result === 'rejected') {
          toRemove.push(item.event_id);
          if (onNotifyRejection) {
            if (item.reject_reason === 'too_old') {
              onNotifyRejection('That day is too old to update');
            } else {
              onNotifyRejection('Check-in event rejected: ' + (item.reject_reason || 'invalid'));
            }
          }
        }
      });
    }

    const uniqueToRemove = Array.from(new Set(toRemove));
    await removeEventsFromOutbox(uniqueToRemove);

    const remaining = events.length - uniqueToRemove.length;
    return { pendingCount: remaining, syncedCount: uniqueToRemove.length };
  } catch (err) {
    console.warn('Network sync failed, keeping events in outbox for retry:', err);
    return { pendingCount: events.length, syncedCount: 0 };
  }
}

export async function flushOutbox(
  userId: string,
  sendBatchRpc: (events: CheckinEvent[]) => Promise<SyncBatchResult>,
  onNotifyRejection?: (msg: string) => void
): Promise<{ pendingCount: number; syncedCount: number }> {
  if (!userId.trim()) return { pendingCount: 0, syncedCount: 0 };

  const existingFlush = inFlightFlushes.get(userId);
  if (existingFlush) {
    return existingFlush;
  }

  const flushPromise = flushOutboxInternal(userId, sendBatchRpc, onNotifyRejection).finally(() => {
    inFlightFlushes.delete(userId);
  });
  inFlightFlushes.set(userId, flushPromise);
  return flushPromise;
}
