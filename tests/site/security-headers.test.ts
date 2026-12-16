import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { TASKS_URL } from "../../src/lib/tasks/config";

type Config = Readonly<{ poweredByHeader?: boolean; headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]> }>;

async function loadConfig(): Promise<Config> {
  const loaded = (await import("../../next.config.mjs")) as unknown as { default: Config };
  return loaded.default;
}

async function policy(): Promise<ReadonlyMap<string, readonly string[]>> {
  const [rule] = await (await loadConfig()).headers();
  const csp = rule.headers.find((header) => header.key === "Content-Security-Policy");
  assert.ok(csp, "no Content-Security-Policy header");
  return new Map(
    csp.value.split(";").map((part) => {
      const [name, ...sources] = part.trim().split(/\s+/);
      return [name, sources] as const;
    }),
  );
}

test("every response carries a policy that blocks plugins, framing and foreign form posts", async () => {
  const csp = await policy();
  assert.deepEqual(csp.get("default-src"), ["'self'"]);
  assert.deepEqual(csp.get("object-src"), ["'none'"]);
  assert.deepEqual(csp.get("frame-ancestors"), ["'none'"]);
  assert.deepEqual(csp.get("base-uri"), ["'self'"]);
  assert.deepEqual(csp.get("form-action"), ["'self'"]);
});

test("scripts only load from the site itself, and eval is off outside development", async () => {
  const sources = (await policy()).get("script-src") ?? [];
  assert.deepEqual([...sources].sort(), ["'self'", "'unsafe-inline'"]);
});

test("the policy allows what the pages really use: episodes, thumbnails, tasks and the viewer", async () => {
  const csp = await policy();
  const player = readFileSync(join(process.cwd(), "src/components/danslab/VideoCard.tsx"), "utf8");
  const viewer = readFileSync(join(process.cwd(), "public/viewer.html"), "utf8");
  const [playerOrigin] = player.match(/https:\/\/www\.youtube[\w.-]+/) ?? [];
  const [viewerOrigin] = viewer.match(/https:\/\/[a-z]+\.supabase\.co/) ?? [];
  assert.ok(playerOrigin && csp.get("frame-src")?.includes(playerOrigin));
  assert.ok(csp.get("img-src")?.includes("https://i.ytimg.com"));
  assert.ok(viewerOrigin && csp.get("connect-src")?.includes(viewerOrigin));
  assert.ok(csp.get("connect-src")?.includes(TASKS_URL));
  assert.ok(csp.get("media-src")?.includes(TASKS_URL), "task videos play from the tasks project");
});

test("the server does not advertise its framework", async () => {
  assert.equal((await loadConfig()).poweredByHeader, false);
});
