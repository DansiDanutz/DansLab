import assert from "node:assert/strict";
import { test } from "node:test";

import { createProgressStore, parseProgress, STORAGE_BLOCKED, STORAGE_KEY } from "../../src/lib/ggpoker-guide/progress";

// The /GGPokerAdmin reading progress moved from a setState-in-effect to
// useSyncExternalStore (#81). These cover the store behind it, including the
// paths where the browser refuses storage.

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
}

const blocked = {
  getItem: (): string | null => { throw new Error("SecurityError"); },
  setItem: (): void => { throw new Error("SecurityError"); },
};

const CHAPTERS = ["start", "dashboard", "marketplace"] as const;

test("saved progress is read back, and an empty store reads as none", () => {
  const events = new EventTarget();
  assert.equal(createProgressStore(() => memoryStorage(), () => events).read(), "[]");

  const storage = memoryStorage({ [STORAGE_KEY]: '["start","dashboard"]' });
  const raw = createProgressStore(() => storage, () => events).read();
  assert.deepEqual(parseProgress(raw, CHAPTERS), ["start", "dashboard"]);
});

test("parsing drops unknown chapters, duplicates, non-strings and corrupt JSON", () => {
  assert.deepEqual(parseProgress('["start","gone","start",7,null,"marketplace"]', CHAPTERS), ["start", "marketplace"]);
  assert.deepEqual(parseProgress("{not json", CHAPTERS), []);
  assert.deepEqual(parseProgress('{"start":true}', CHAPTERS), []);
  assert.deepEqual(parseProgress(STORAGE_BLOCKED, CHAPTERS), []);
});

test("a write saves the ids and wakes this tab's subscribers", () => {
  const storage = memoryStorage();
  const store = createProgressStore(() => storage, () => new EventTarget());
  let calls = 0;
  const unsubscribe = store.subscribe(() => { calls += 1; });

  assert.equal(store.write(["start"]), true);
  assert.equal(storage.data.get(STORAGE_KEY), '["start"]');
  assert.equal(calls, 1);
  assert.deepEqual(parseProgress(store.read(), CHAPTERS), ["start"]);

  unsubscribe();
  store.write(["start", "dashboard"]);
  assert.equal(calls, 1, "an unsubscribed listener was still called");
});

test("another tab's storage event wakes subscribers until they unsubscribe", () => {
  const events = new EventTarget();
  const store = createProgressStore(() => memoryStorage(), () => events);
  let calls = 0;
  const unsubscribe = store.subscribe(() => { calls += 1; });

  events.dispatchEvent(new Event("storage"));
  assert.equal(calls, 1);
  unsubscribe();
  events.dispatchEvent(new Event("storage"));
  assert.equal(calls, 1);
});

test("blocked storage reads as STORAGE_BLOCKED and a failed write reports false without notifying", () => {
  const store = createProgressStore(() => blocked, () => new EventTarget());
  let calls = 0;
  store.subscribe(() => { calls += 1; });

  assert.equal(store.read(), STORAGE_BLOCKED);
  assert.equal(store.write(["start"]), false);
  assert.equal(calls, 0);
});
