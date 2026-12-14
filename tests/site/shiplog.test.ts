import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  buildShipLog,
  dayCounts,
  fetchShipLog,
  formatShipDay,
  groupByDay,
  publicRepoNames,
  repoCounts,
  searchUrl,
  windowDays,
  type ShipItem,
  type ShipLog,
} from "../../src/lib/shiplog";

// The ship components import their stylesheet, which Node cannot load. Stub .css files.
type LoadHook = (url: string, context: unknown, next: (url: string, context: unknown) => unknown) => unknown;
const { registerHooks } = nodeModule as unknown as { registerHooks: (hooks: { load: LoadHook }) => void };
registerHooks({
  load: (url, context, next) => (url.endsWith(".css") ? { format: "module", source: "", shortCircuit: true } : next(url, context)),
});
const loadComponents = () => import("../../src/components/danslab/ShipPulse");

const NOW = new Date("2026-12-08T12:00:00Z");

function searchItem(repo: string, number: number, mergedAt: string, title = `PR ${number}`) {
  return {
    title,
    number,
    html_url: `https://github.com/${repo}/pull/${number}`,
    repository_url: `https://api.github.com/repos/${repo}`,
    state: "closed",
    pull_request: { merged_at: mergedAt, html_url: `https://github.com/${repo}/pull/${number}` },
  };
}

const SEARCH_PAGE = {
  total_count: 7,
  incomplete_results: false,
  items: [
    searchItem("DansiDanutz/Nervix-Game", 10, "2026-12-08T09:00:00Z", "feat: arena"),
    searchItem("DansiDanutz/Nervix-Game", 11, "2026-12-07T22:30:00Z"),
    searchItem("DansiDanutz/Nervix-Game", 12, "2026-12-02T01:00:00Z"),
    searchItem("DansiDanutz/DansLab", 65, "2026-12-08T00:58:39Z", "feat: videos page"),
    searchItem("DansiDanutz/SecretVault", 3, "2026-12-08T10:00:00Z", "private work"),
    searchItem("DansiDanutz/DansLab", 50, "2026-11-30T10:00:00Z", "too old"),
    { title: "no pull_request field", number: 1, html_url: "https://github.com/x/y/issues/1" },
  ],
};

const REPOS = [
  { full_name: "DansiDanutz/Nervix-Game", private: false, visibility: "public" },
  { full_name: "DansiDanutz/DansLab", private: false, visibility: "public" },
  { full_name: "DansiDanutz/SecretVault", private: true, visibility: "private" },
  { full_name: "DansiDanutz/Internal", private: false, visibility: "internal" },
];

const LOG: ShipLog = buildShipLog({ searchPages: [SEARCH_PAGE], publicRepos: publicRepoNames(REPOS), now: NOW });

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

test("only repos the public listing confirms as public are allowed", () => {
  assert.deepEqual([...publicRepoNames(REPOS)].sort(), ["DansiDanutz/DansLab", "DansiDanutz/Nervix-Game"]);
  assert.equal(publicRepoNames({ message: "Not Found" }).size, 0);
});

test("transform keeps public merges in the window, drops private, old and malformed items", () => {
  assert.equal(LOG.status, "ok");
  assert.equal(LOG.total, 4);
  assert.ok(!LOG.items.some((item) => item.repo.includes("SecretVault")), "private repo leaked");
  assert.ok(!LOG.items.some((item) => item.title === "too old"));
  assert.deepEqual(
    LOG.items.map((item) => item.number),
    [10, 65, 11, 12],
    "items are newest first",
  );
  assert.deepEqual(LOG.repos, [
    { repo: "DansiDanutz/Nervix-Game", count: 3 },
    { repo: "DansiDanutz/DansLab", count: 1 },
  ]);
  assert.equal(LOG.truncated, false);
});

test("a private item is dropped even when the allow-list is empty", () => {
  const log = buildShipLog({ searchPages: [SEARCH_PAGE], publicRepos: new Set(), now: NOW });
  assert.equal(log.total, 0);
  assert.equal(log.items.length, 0);
});

test("the 7-day window ends today (UTC) and counts merges per day", () => {
  assert.deepEqual(windowDays(NOW), [
    "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08",
  ]);
  assert.deepEqual(
    LOG.days.map((day) => day.count),
    [1, 0, 0, 0, 0, 1, 2],
  );
  assert.equal(dayCounts([], NOW).length, 7);
  assert.equal(formatShipDay("2026-12-07"), "Mon 7 Dec");
});

test("grouping by day is newest day first and does not mutate the input", () => {
  const items: readonly ShipItem[] = Object.freeze([...LOG.items].reverse());
  const groups = groupByDay(items);
  assert.deepEqual(groups.map((group) => group.date), ["2026-12-08", "2026-12-07", "2026-12-02"]);
  assert.deepEqual(groups[0].items.map((item) => item.number), [10, 65]);
  assert.equal(repoCounts(items).length, 2);
});

test("the search query is public-only, scoped to the owners and the window start", () => {
  const query = new URL(searchUrl(NOW, 2)).searchParams;
  assert.equal(query.get("q"), "is:pr is:merged is:public user:DansiDanutz user:OpenPoker4all merged:>=2026-12-02");
  assert.equal(query.get("page"), "2");
  assert.equal(query.get("per_page"), "100");
});

test("fetchShipLog sends the token only when given, and filters private repos end to end", async () => {
  const seen: { url: string; auth?: string }[] = [];
  const fetchImpl = async (url: string, init?: RequestInit) => {
    seen.push({ url, auth: (init?.headers as Record<string, string> | undefined)?.Authorization });
    if (url.includes("/search/issues")) return jsonResponse(SEARCH_PAGE);
    if (url.includes("/users/DansiDanutz/repos")) return jsonResponse(REPOS);
    if (url.includes("/users/OpenPoker4all/repos")) return jsonResponse([]);
    if (url.endsWith("Nervix-Game/releases/latest")) {
      return jsonResponse({ tag_name: "v1.2.0", name: "Arena", html_url: "https://github.com/DansiDanutz/Nervix-Game/releases/tag/v1.2.0", published_at: "2026-12-06T08:00:00Z" });
    }
    return jsonResponse({ message: "Not Found" }, 404);
  };
  const log = await fetchShipLog({ fetchImpl, now: NOW, token: "test-token" });
  assert.equal(log.status, "ok");
  if (log.status !== "ok") return;
  assert.equal(log.total, 4);
  assert.deepEqual(log.releases.map((release) => release.tag), ["v1.2.0"]);
  assert.ok(seen.every((call) => call.auth === "Bearer test-token"));
  assert.ok(!seen.some((call) => call.url.includes("SecretVault")));

  const anonymous: (string | undefined)[] = [];
  await fetchShipLog({
    fetchImpl: async (url, init) => {
      anonymous.push((init?.headers as Record<string, string>).Authorization);
      return url.includes("/repos?") ? jsonResponse(REPOS) : jsonResponse({ total_count: 0, items: [] });
    },
    now: NOW,
    token: "",
  });
  assert.ok(anonymous.every((auth) => auth === undefined));
});

test("fetchShipLog counts merges in the OpenPoker4all organisation's public repos", async () => {
  const openPoker = searchItem("OpenPoker4all/OpenPoker", 451, "2026-12-08T11:00:00Z", "Match Club checkout");
  const fetchImpl = async (url: string) => {
    if (url.includes("/search/issues")) return jsonResponse({ ...SEARCH_PAGE, items: [...SEARCH_PAGE.items, openPoker] });
    if (url.includes("/users/DansiDanutz/repos")) return jsonResponse(REPOS);
    if (url.includes("/users/OpenPoker4all/repos")) {
      return jsonResponse([{ full_name: "OpenPoker4all/OpenPoker", private: false, visibility: "public" }]);
    }
    return jsonResponse({ message: "Not Found" }, 404);
  };
  const log = await fetchShipLog({ fetchImpl, now: NOW, token: "" });
  assert.equal(log.status, "ok");
  if (log.status !== "ok") return;
  assert.equal(log.total, 5);
  assert.ok(log.repos.some((entry) => entry.repo === "OpenPoker4all/OpenPoker"));
});

test("a GitHub error or network failure becomes the unavailable state, never a throw", async () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    const limited = await fetchShipLog({ fetchImpl: async () => jsonResponse({ message: "rate limited" }, 403), now: NOW, token: "" });
    assert.equal(limited.status, "unavailable");
    const offline = await fetchShipLog({
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
      now: NOW,
      token: "",
    });
    assert.deepEqual(offline, { status: "unavailable", reason: "GitHub could not be reached" });
  } finally {
    console.error = originalError;
  }
});

test("the home section renders the count, strip, top 5 latest and a link to /shipped", async () => {
  const { ShipPulseView } = await loadComponents();
  const html = renderToStaticMarkup(createElement(ShipPulseView, { log: LOG }));
  assert.match(html, /SHIPPED \/\/ THIS WEEK/);
  assert.match(html, /class="ship-headline-num">4</);
  assert.equal((html.match(/class="ship-strip-day/g) ?? []).length, 7);
  assert.match(html, /href="\/shipped"/);
  assert.match(html, /See everything shipped/);
  assert.match(html, /href="https:\/\/github.com\/DansiDanutz\/Nervix-Game\/pull\/10"/);
  assert.doesNotMatch(html, /SecretVault/);
  assert.match(html, /public repos only/);
});

test("the home section and page render a friendly state when the feed is unavailable", async () => {
  const { ShipPulseView, ShippedView } = await loadComponents();
  const log = { status: "unavailable", reason: "GitHub 403" } as const;
  const pulse = renderToStaticMarkup(createElement(ShipPulseView, { log }));
  const page = renderToStaticMarkup(createElement(ShippedView, { log }));
  for (const html of [pulse, page]) {
    assert.match(html, /feed is unavailable/);
    assert.doesNotMatch(html, /GitHub 403/, "internal reason is not shown to visitors");
  }
  assert.match(pulse, /href="\/shipped"/);
});

test("the /shipped page renders the leaderboard and a feed grouped by day with time elements", async () => {
  const { ShippedView } = await loadComponents();
  const html = renderToStaticMarkup(createElement(ShippedView, { log: LOG }));
  assert.match(html, /What the lab <em>shipped<\/em> this week/);
  assert.match(html, /Updated hourly from GitHub · public repos only/);
  assert.match(html, /<ol class="ship-board">.*Nervix-Game.*3 PRs.*DansLab.*1 PR</);
  assert.deepEqual(
    [...html.matchAll(/<h3 id="ship-day-([\d-]+)"/g)].map((match) => match[1]),
    ["2026-12-08", "2026-12-07", "2026-12-02"],
  );
  assert.match(html, /<time datetime="2026-12-08T09:00:00Z">09:00 UTC<\/time>/i);
  assert.doesNotMatch(html, /private work/);
});
