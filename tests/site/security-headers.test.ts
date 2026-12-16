import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { embedUrl, thumbnailUrl } from "../../src/lib/spotlight";
import { TASKS_URL } from "../../src/lib/tasks/config";

type Config = Readonly<{ poweredByHeader?: boolean; headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]> }>;

async function loadConfig(): Promise<Config> {
  const loaded = (await import("../../next.config.mjs")) as unknown as { default: Config };
  return loaded.default;
}

async function policy(): Promise<ReadonlyMap<string, readonly string[]>> {
  return policyOf(await loadConfig());
}

async function policyOf(config: Config): Promise<ReadonlyMap<string, readonly string[]>> {
  const [rule] = await config.headers();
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
  const viewer = readFileSync(join(process.cwd(), "public/viewer.html"), "utf8");
  const [viewerOrigin] = viewer.match(/https:\/\/[a-z]+\.supabase\.co/) ?? [];
  assert.ok(csp.get("frame-src")?.includes(new URL(embedUrl("abc123DEF45")).origin));
  assert.ok(csp.get("img-src")?.includes(new URL(thumbnailUrl("abc123DEF45", "hqdefault")).origin));
  assert.ok(viewerOrigin && csp.get("connect-src")?.includes(viewerOrigin));
  assert.ok(csp.get("connect-src")?.includes(TASKS_URL));
  assert.ok(csp.get("media-src")?.includes(TASKS_URL), "task videos play from the tasks project");
});

test("only Vercel previews allow the Vercel toolbar", async () => {
  assert.ok(![...(await policy()).values()].flat().some((source) => source.includes("vercel")));

  const before = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "preview";
  try {
    // A query string makes Node evaluate the config again, now as a preview build would.
    const preview = (await import(`../../next.config.mjs?${"preview"}`)) as unknown as { default: Config };
    const csp = await policyOf(preview.default);
    for (const directive of ["script-src", "connect-src", "frame-src", "img-src", "style-src", "font-src"]) {
      assert.ok(csp.get(directive)?.includes("https://vercel.live"), directive);
    }
    assert.ok(csp.get("font-src")?.includes("'self'"), "the site's own fonts still load");
  } finally {
    if (before === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = before;
  }
});

test("the server does not advertise its framework", async () => {
  assert.equal((await loadConfig()).poweredByHeader, false);
});

test("only font files are cached for good, because only their names change with the content", async () => {
  const rules = await (await loadConfig()).headers();
  const cached = rules.filter((rule) => rule.headers.some((header) => /immutable/.test(header.value)));
  assert.deepEqual(cached.map((rule) => rule.source), ["/fonts/:file(.*\\.woff2)"]);
});
