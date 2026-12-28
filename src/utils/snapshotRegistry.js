/**
 * Central registry for active Firestore onSnapshot listener unsubscribers.
 * Ensures every realtime listener is cleanly stopped before signOut(auth).
 */

const activeListeners = new Set();

export function registerListener(unsubscribe) {
  if (typeof unsubscribe !== 'function') {
    return () => {};
  }
  activeListeners.add(unsubscribe);
  let called = false;
  return () => {
    if (called) return;
    called = true;
    activeListeners.delete(unsubscribe);
    try {
      unsubscribe();
    } catch (err) {
      console.warn('[SnapshotRegistry] Unsubscribe error:', err?.message || err);
    }
  };
}

export function unsubscribeAllListeners() {
  const snapshot = Array.from(activeListeners);
  activeListeners.clear();
  for (const unsub of snapshot) {
    try {
      unsub();
    } catch (err) {
      console.warn('[SnapshotRegistry] Cleanup error:', err?.message || err);
    }
  }
}
