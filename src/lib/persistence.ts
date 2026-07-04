// ---------- LocalStorage persistence ----------
// Saves state between refreshes so the demo feels continuous.

const KEY = "sentinel.v2";
const TTL = 1000 * 60 * 60 * 8; // 8 hours

export interface PersistedSnapshot {
  timestamp: number;
  version: number;
  data: any;
}

export function saveSnapshot(data: any) {
  try {
    const snap: PersistedSnapshot = { timestamp: Date.now(), version: 2, data };
    localStorage.setItem(KEY, JSON.stringify(snap));
  } catch { /* quota exceeded — ignore */ }
}

export function loadSnapshot(): any | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const snap: PersistedSnapshot = JSON.parse(raw);
    if (snap.version !== 2) return null;
    if (Date.now() - snap.timestamp > TTL) {
      localStorage.removeItem(KEY);
      return null;
    }
    return snap.data;
  } catch { return null; }
}

export function clearSnapshot() {
  localStorage.removeItem(KEY);
}

// Throttled save (don't thrash localStorage)
let saveTimer: number | null = null;
export function queueSave(data: any) {
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => saveSnapshot(data), 1500);
}
