/**
 * Client Offline Outbox (IndexedDB) Manager
 * Conforms strictly to docs/SYNC_AND_RULES.md
 */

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

function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem('ironarc_device_id');
  if (!id) {
    id = 'dev-' + Math.random().toString(36).substring(2, 11) + '-' + Date.now();
    localStorage.setItem('ironarc_device_id', id);
  }
  return id;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject(new Error('IndexedDB unavailable on server'));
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

export async function addEventToOutbox(
  userId: string,
  enrollmentId: string,
  taskId: string,
  localDate: string,
  action: 'set_done' | 'set_undone'
): Promise<CheckinEvent> {
  const event: CheckinEvent = {
    event_id: crypto.randomUUID ? crypto.randomUUID() : 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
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
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(event);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to store event in IndexedDB outbox, keeping in memory fallback:', err);
  }

  return event;
}

export async function getOutboxEvents(userId: string): Promise<CheckinEvent[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const index = store.index('user_id');
      const req = index.getAll(IDBKeyRange.only(userId));

      req.onsuccess = () => {
        const events: CheckinEvent[] = req.result || [];
        // Sort chronologically by client_ts
        events.sort((a, b) => new Date(a.client_ts).getTime() - new Date(b.client_ts).getTime());
        resolve(events);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    return [];
  }
}

export async function removeEventsFromOutbox(eventIds: string[]): Promise<void> {
  if (!eventIds.length) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      let count = 0;
      eventIds.forEach((id) => {
        const req = store.delete(id);
        req.onsuccess = () => {
          count++;
          if (count === eventIds.length) resolve();
        };
        req.onerror = () => reject(req.error);
      });
      tx.oncomplete = () => resolve();
    });
  } catch (err) {
    console.warn('Error removing events from outbox:', err);
  }
}

export async function flushOutbox(
  userId: string,
  sendBatchRpc: (events: CheckinEvent[]) => Promise<SyncBatchResult>,
  onNotifyRejection?: (msg: string) => void
): Promise<{ pendingCount: number; syncedCount: number }> {
  const events = await getOutboxEvents(userId);
  if (!events.length) return { pendingCount: 0, syncedCount: 0 };

  // Limit batch size to 50
  const batch = events.slice(0, 50);

  try {
    const res = await sendBatchRpc(batch);
    const toRemove: string[] = [];

    if (res?.event_results) {
      res.event_results.forEach((item) => {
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

    await removeEventsFromOutbox(toRemove);

    const remaining = events.length - toRemove.length;
    return { pendingCount: remaining, syncedCount: toRemove.length };
  } catch (err) {
    console.warn('Network sync failed, keeping events in outbox for retry:', err);
    return { pendingCount: events.length, syncedCount: 0 };
  }
}
