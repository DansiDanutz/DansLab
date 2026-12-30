import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  SLOW_THRESHOLD_MS,
  buildReport,
  checkProduct,
  checkProducts,
  classifyFailure,
  classifyResponse,
  computeTotals,
  failureKind,
  formatMs,
  formatUtcTime,
  isExternalHref,
  median,
  sortByState,
  summaryLine,
  type ProductStatus,
  type StatusReport,
} from "../../src/lib/status";

// The status components import their stylesheet; Node cannot load CSS, so it is stubbed out.
createRequire(__filename).extensions[".css"] = () => undefined;
const loadComponents = () => import("../../src/components/danslab/StatusStrip");

const CHECKED_AT = "2026-12-08T14:05:30.000Z";

function status(overrides: Partial<ProductStatus>): ProductStatus {
  return {
    id: "p",
    name: "Product",
    href: "https://example.com",
    color: "#c0392b",
    state: "up",
    reason: "Up",
    httpStatus: 200,
    ms: 400,
    onSite: false,
    checkedAt: CHECKED_AT,
    ...overrides,
  };
}

const FIXTURE: readonly ProductStatus[] = [
  status({ id: "a", name: "Alpha", ms: 300 }),
  status({ id: "b", name: "Bravo", state: "down", reason: "Server error 502", httpStatus: 502, ms: 900 }),
  status({ id: "c", name: "Charlie", state: "degraded", reason: "Slow response", ms: 4200 }),
  status({ id: "d", name: "Delta", ms: 500 }),
  status({ id: "e", name: "Echo", href: "/videos", httpStatus: null, ms: null, onSite: true, reason: "Part of this site" }),
];

const fakeResponse = (code: number) => new Response(null, { status: code });

test("2xx and 3xx answers are up, and degraded only when slow", () => {
  assert.equal(classifyResponse(200, 120).state, "up");
  assert.equal(classifyResponse(304, 120).state, "up");
  assert.equal(classifyResponse(200, SLOW_THRESHOLD_MS).state, "up");
  assert.deepEqual(classifyResponse(200, SLOW_THRESHOLD_MS + 1), { state: "degraded", reason: "Slow response" });
});

test("auth walls, bot shields and rate limits count as up; other 4xx are degraded", () => {
  for (const code of [401, 403, 429]) assert.equal(classifyResponse(code, 100).state, "up", `${code}`);
  assert.equal(classifyResponse(403, SLOW_THRESHOLD_MS + 500).state, "degraded");
  assert.deepEqual(classifyResponse(404, 100), { state: "degraded", reason: "Page error 404" });
  assert.equal(classifyResponse(410, 100).state, "degraded");
});

test("5xx, timeouts and network errors are down", () => {
  assert.deepEqual(classifyResponse(500, 100), { state: "down", reason: "Server error 500" });
  assert.equal(classifyResponse(503, 50).state, "down");
  assert.equal(classifyFailure("timeout").state, "down");
  assert.equal(classifyFailure("network").state, "down");
  assert.equal(failureKind(new DOMException("t", "TimeoutError")), "timeout");
  assert.equal(failureKind(new DOMException("a", "AbortError")), "timeout");
  assert.equal(failureKind(new TypeError("fetch failed")), "network");
  assert.equal(failureKind("weird"), "network");
});

test("only absolute http(s) links are checked over the network", () => {
  assert.ok(isExternalHref("https://nervix.ai"));
  assert.ok(isExternalHref("HTTP://example.com"));
  assert.ok(!isExternalHref("/videos"));
  assert.ok(!isExternalHref("mailto:dan@example.com"));
});

test("sorting puts down first, then degraded, then up, keeping order inside groups", () => {
  assert.deepEqual(sortByState(FIXTURE).map((p) => p.id), ["b", "c", "a", "d", "e"]);
  assert.deepEqual(FIXTURE.map((p) => p.id), ["a", "b", "c", "d", "e"], "input is not mutated");
});

test("median handles empty, odd and even lists without mutating them", () => {
  const values = [900, 100, 500];
  assert.equal(median([]), null);
  assert.equal(median(values), 500);
  assert.equal(median([100, 200, 301, 400]), 251);
  assert.deepEqual(values, [900, 100, 500]);
});

test("totals count states and take the median of measured times only", () => {
  assert.deepEqual(computeTotals(FIXTURE), { total: 5, up: 3, degraded: 1, down: 1, medianMs: 700 });
  assert.deepEqual(computeTotals([]), { total: 0, up: 0, degraded: 0, down: 0, medianMs: null });
});

test("summary, time and duration text", () => {
  assert.equal(summaryLine(computeTotals(FIXTURE)), "3 of 5 products are up");
  assert.equal(summaryLine(computeTotals([FIXTURE[0]])), "1 of 1 product is up");
  assert.equal(summaryLine(computeTotals([])), "No products could be checked");
  assert.equal(formatUtcTime(CHECKED_AT), "14:05 UTC");
  assert.equal(formatUtcTime("not a date"), "—");
  assert.equal(formatMs(420), "420 ms");
  assert.equal(formatMs(4200), "4.2 s");
  assert.equal(formatMs(null), "—");
});

test("checkProduct uses one GET that follows redirects with a timeout, and classifies it", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return fakeResponse(200);
  };
  const result = await checkProduct({ id: "x", name: "X", href: "https://x.test", color: "#fff" }, fetcher, CHECKED_AT);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init?.method, "GET");
  assert.equal(calls[0].init?.redirect, "follow");
  assert.ok(calls[0].init?.signal instanceof AbortSignal);
  assert.equal(result.state, "up");
  assert.equal(result.httpStatus, 200);
  assert.equal(typeof result.ms, "number");
  assert.equal(result.checkedAt, CHECKED_AT);
});

test("checkProduct never throws: network failures become down and are logged", async () => {
  const originalError = console.error;
  const logged: unknown[] = [];
  console.error = (...args: unknown[]) => void logged.push(args);
  try {
    const fetcher = async () => {
      throw new TypeError("fetch failed");
    };
    const result = await checkProduct({ id: "x", name: "X", href: "https://x.test", color: "#fff" }, fetcher);
    assert.equal(result.state, "down");
    assert.equal(result.httpStatus, null);
    assert.equal(result.ms, null);
    assert.equal(logged.length, 1);
  } finally {
    console.error = originalError;
  }
});

test("checkProducts skips same-site links, checks the rest and returns a sorted report", async () => {
  const codes: Record<string, number> = { "https://a.test": 200, "https://b.test": 503 };
  const fetched: string[] = [];
  const fetcher = async (url: string) => {
    fetched.push(url);
    return fakeResponse(codes[url]);
  };
  const report = await checkProducts(
    [
      { id: "a", name: "A", href: "https://a.test", color: "#111" },
      { id: "site", name: "Site", href: "/videos", color: "#222" },
      { id: "b", name: "B", href: "https://b.test", color: "#333" },
    ],
    fetcher,
  );
  assert.deepEqual(fetched.sort(), ["https://a.test", "https://b.test"]);
  assert.deepEqual(report.products.map((p) => p.id), ["b", "a", "site"]);
  assert.equal(report.products.find((p) => p.id === "site")?.onSite, true);
  assert.deepEqual({ ...report.totals, medianMs: null }, { total: 3, up: 2, degraded: 0, down: 1, medianMs: null });
});

const REPORT: StatusReport = buildReport(FIXTURE, CHECKED_AT);

test("the strip shows the live count, issues, median and one titled dot per product", async () => {
  const { StatusStripView } = await loadComponents();
  const html = renderToStaticMarkup(createElement(StatusStripView, { report: REPORT }));
  assert.match(html, /href="\/status"/);
  assert.match(html, /3\/5 products live · 1 slow · 1 down · median 700 ms/);
  assert.equal(html.match(/status-dot--sm/g)?.length, 5);
  assert.match(html, /title="Bravo: Down"/);
  assert.match(html, /data-state="down"/);
});

test("the strip renders sensibly when no checks ran", async () => {
  const { StatusStripView } = await loadComponents();
  const html = renderToStaticMarkup(createElement(StatusStripView, { report: buildReport([], CHECKED_AT) }));
  assert.match(html, /Live status checks are unavailable right now/);
  assert.match(html, /data-state="unknown"/);
  assert.doesNotMatch(html, /status-dot--sm/);
});

test("the board lists products down first with state text, timing, HTTP code and accent", async () => {
  const { StatusBoard } = await loadComponents();
  const html = renderToStaticMarkup(createElement(StatusBoard, { report: REPORT }));
  assert.match(html, /3 of 5 products are up/);
  assert.match(html, /Last checked 14:05 UTC/);
  const order = ["Bravo", "Charlie", "Alpha", "Delta", "Echo"].map((name) => html.indexOf(`>${name}</a>`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(order.every((index) => index > 0));
  assert.match(html, />Down</);
  assert.match(html, />Slow or partial</);
  assert.match(html, /<dd>502<\/dd>/);
  assert.match(html, /<dd>4.2 s<\/dd>/);
  assert.match(html, /<dd>This site<\/dd>/);
  assert.match(html, /--status-accent:#c0392b/);
  assert.match(html, /href="https:\/\/example.com" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /href="\/videos" target/);
});

test("the board explains an empty run instead of an empty grid", async () => {
  const { StatusBoard } = await loadComponents();
  const html = renderToStaticMarkup(createElement(StatusBoard, { report: buildReport([], CHECKED_AT) }));
  assert.match(html, /No products could be checked/);
  assert.match(html, /could not run this time/);
  assert.doesNotMatch(html, /status-grid/);
});

test("the board links a product without an open button to its page here, not to the product", async () => {
  const { StatusBoard } = await loadComponents();
  const [first] = buildReport(FIXTURE, CHECKED_AT).products;
  const report = buildReport([{ ...first, id: "repoaudit", name: "RepoAudit", href: "https://board.test" }], CHECKED_AT);
  const html = renderToStaticMarkup(createElement(StatusBoard, { report }));
  assert.match(html, /href="\/products\/repoaudit"/);
  assert.doesNotMatch(html, /board\.test/);
});
