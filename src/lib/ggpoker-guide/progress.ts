/**
 * Reading progress for /GGPokerAdmin, kept in localStorage.
 *
 * GuideClient reads it through useSyncExternalStore: `read` is the snapshot,
 * `subscribe` wakes React on this tab's writes and on other tabs' `storage`
 * events. Storage can be blocked (private mode, strict settings), so reads
 * return STORAGE_BLOCKED and writes report failure instead of throwing.
 */

export const STORAGE_KEY = "danslab.ggpoker-guide.read.v1";
export const STORAGE_BLOCKED = "\u0000blocked";
/** What the server renders, before the browser's storage is read. */
export const SERVER_PROGRESS = "[]";

type StorageLike = Pick<Storage, "getItem" | "setItem">;
type EventSource = Pick<EventTarget, "addEventListener" | "removeEventListener">;

export type ProgressStore = Readonly<{
  subscribe: (listener: () => void) => () => void;
  read: () => string;
  /** Saves the ids and notifies subscribers. False when storage refuses the write. */
  write: (ids: readonly string[]) => boolean;
}>;

export function createProgressStore(storage: () => StorageLike, events: () => EventSource): ProgressStore {
  const listeners = new Set<() => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      events().addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        events().removeEventListener("storage", listener);
      };
    },
    read() {
      try { return storage().getItem(STORAGE_KEY) || "[]"; } catch { return STORAGE_BLOCKED; }
    },
    write(ids) {
      try { storage().setItem(STORAGE_KEY, JSON.stringify(ids)); } catch { return false; }
      listeners.forEach((listener) => listener());
      return true;
    },
  };
}

/** Saved chapter ids that still exist, without duplicates. Corrupt or blocked storage reads as none. */
export function parseProgress(raw: string, chapterIds: readonly string[]): string[] {
  try {
    const saved: unknown = JSON.parse(raw);
    if (Array.isArray(saved)) return [...new Set(saved.filter((id): id is string => typeof id === "string" && chapterIds.includes(id)))];
  } catch { /* fall through */ }
  return [];
}
