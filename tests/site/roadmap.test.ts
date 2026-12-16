import "./helpers/stub-css";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import OpenPokerRoadmapPage from "../../src/app/OpenPoker-roadmap/page";
import { fetchRoadmap, parseRoadmap } from "../../src/lib/roadmap";

const pull = { number: 461, title: "Unify club websites", author: "DansiDanutz", url: "https://github.com/OpenPoker4all/OpenPoker/pull/461", merged_at: "2026-12-15T02:42:55Z", labels: [] };
const feed = {
  repo: "OpenPoker4all/OpenPoker",
  generated_at: "2026-12-15T06:00:08.451460+00:00",
  totals: { shipped_7d: 60, shipped_24h: 10, awaiting_review: 1, drafts: 0, pending_contributor_submissions: 1 },
  shipped: [pull],
  awaiting: [{ ...pull, number: 470, title: "Waiting", merged_at: undefined, age_days: 3 }],
  pending_submissions: [{ plugin_id: "clock", nick: "ana", created_at: "2026-12-14T10:00:00Z" }],
  focus: [{ kind: "review", label: "Review 470", detail: "Three days old", url: "https://github.com/OpenPoker4all/OpenPoker/pull/470" }],
  errors: [],
};

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

async function pageFor(body: unknown): Promise<string> {
  globalThis.fetch = async () => Response.json(body);
  return renderToStaticMarkup(await OpenPokerRoadmapPage());
}

test("the roadmap page shows the published numbers, pulls and submissions", async () => {
  const html = await pageFor(feed);
  for (const text of ["60 merged this week", "Unify club websites", "3d open", "Review 470", "clock · ana · 2026-12-14"]) {
    assert.ok(html.includes(text), `missing: ${text}`);
  }
});

test("a feed with the wrong shape shows the notice; it runs while building, so a crash would stop every deploy", async () => {
  for (const body of [{}, null, [], "down for maintenance", { totals: null, generated_at: feed.generated_at }, { ...feed, generated_at: 5 }]) {
    assert.match(await pageFor(body), /Roadmap not published yet/, JSON.stringify(body));
  }
});

test("broken entries are dropped and missing numbers are shown as unknown, not as zero", async () => {
  const html = await pageFor({
    ...feed,
    totals: { shipped_7d: "many" },
    shipped: [null, { title: "no number" }, pull],
    awaiting: [{ ...pull, title: "Age not given" }],
    pending_submissions: [{ plugin_id: 4 }],
    focus: undefined,
    errors: undefined,
  });
  assert.ok(html.includes("Unify club websites"));
  assert.ok(html.includes("–d open"), "an age the feed did not give");
  assert.ok(html.includes("– merged this week"));
  assert.ok(!html.includes("no number"));
});

test("links from the feed are used only when they are https", () => {
  const roadmap = parseRoadmap({ ...feed, shipped: [{ ...pull, url: "javascript:alert(1)" }], focus: [{ ...feed.focus[0], url: "http://example.com" }] });
  assert.equal(roadmap?.shipped[0].url, null);
  assert.equal(roadmap?.focus[0].url, null);
});

test("a feed that is down, or never answers, gives nothing instead of an error", async () => {
  assert.equal(await fetchRoadmap(async () => new Response("{}", { status: 502 })), null);
  assert.equal(await fetchRoadmap(async () => { throw new TypeError("fetch failed"); }), null);
  let signal: AbortSignal | null | undefined;
  await fetchRoadmap(async (_url, init) => { signal = init?.signal; return Response.json(feed); });
  assert.ok(signal instanceof AbortSignal, "the request has no time limit");
});
