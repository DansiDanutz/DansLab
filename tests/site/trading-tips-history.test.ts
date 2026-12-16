import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { samplePayload } from "./helpers/history-sample";
import { TradingTipsHistoryView } from "../../src/components/history/TradingTipsHistoryView";
import {
  emptyTradingHistoryPayload,
  fetchTradingTipsHistory,
  filterBriefsWithMatchingSetups,
  filterTradingTips,
  formatOutcomeBadge,
  formatTipPrice,
  mergeRefreshedHistory,
  parseTradingHistoryPayload,
  type SetupOutcomeStatus,
} from "../../src/lib/trading-tips-history";

samplePayload.tips = samplePayload.briefs[0].setups;

test("parseTradingHistoryPayload validates shape and falls back safely on malformed input", () => {
  assert.equal(parseTradingHistoryPayload(null), null);
  assert.equal(parseTradingHistoryPayload({ foo: "bar" }), null);
  const parsed = parseTradingHistoryPayload(samplePayload);
  assert.ok(parsed);
  assert.equal(parsed.summary.totalTips, 2);
  assert.equal(parsed.summary.samanthaSpokenCount, 1);
  assert.equal(emptyTradingHistoryPayload().briefs.length, 0);
});

test("filterTradingTips filters by direction, outcome, provider, and search query", () => {
  assert.equal(
    filterTradingTips(samplePayload.tips, { direction: "LONG", outcome: "ALL", provider: "ALL", query: "" }).length,
    1,
  );
  assert.equal(
    filterTradingTips(samplePayload.tips, { direction: "ALL", outcome: "WIN", provider: "ALL", query: "" })[0]?.symbol,
    "BTC",
  );
  assert.equal(
    filterTradingTips(samplePayload.tips, { direction: "ALL", outcome: "OPEN", provider: "Abliteration.ai", query: "bollinger" })[0]?.symbol,
    "SOL",
  );
});

test("fetchTradingTipsHistory falls back from GitHub API to raw GitHub feed cleanly", async () => {
  const mockFetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes("api.github.com")) {
      return new Response("rate limited", { status: 403 });
    }
    if (url.includes("raw.githubusercontent.com")) {
      return new Response(JSON.stringify(samplePayload), { status: 200 });
    }
    return new Response("not found", { status: 404 });
  }) as unknown as typeof fetch;

  const result = await fetchTradingTipsHistory(mockFetch);
  assert.equal(result.feedSource, "github-raw");
  assert.equal(result.error, null);
  assert.equal(result.payload.tips.length, 2);
});

test("a tip that was never entered says why instead of claiming that candles are missing", () => {
  const graded = samplePayload.tips[0].outcome;
  assert.ok(graded);
  const neverEntered = { ...graded, realizedR: null, pnlPct: null, exitPrice: null };
  const badge = (status: SetupOutcomeStatus, resolved: boolean) => formatOutcomeBadge({ ...neverEntered, status, resolved });

  assert.deepEqual(badge("UNFILLED", true), { label: "ENTRY NOT REACHED", tone: "muted" });
  assert.deepEqual(badge("UNFILLED", false), { label: "WAITING FOR ENTRY", tone: "open" });
  assert.deepEqual(badge("INVALIDATED", true), { label: "VOID · STOP BEFORE ENTRY", tone: "muted" });
  assert.deepEqual(badge("NO_DATA", true), { label: "NO CANDLES", tone: "muted" });
});

test("format helpers and SSR History view render all tips, scorecard, and Samantha relay cleanly", () => {
  assert.equal(formatTipPrice(95300), "$95,300");
  assert.equal(formatOutcomeBadge(samplePayload.tips[0].outcome).label, "TP2 HIT +2.50R");
  const html = renderToStaticMarkup(
    createElement(TradingTipsHistoryView, {
      initial: {
        payload: samplePayload,
        feedSource: "github-api",
        fetchedAt: "2026-11-30T19:00:00.000Z",
        error: null,
      },
    }),
  );
  assert.match(html, /Trading Tips <em>History<\/em>/);
  assert.match(html, /BTC\/USDT/);
  assert.match(html, /SOL\/USDT/);
  assert.match(html, /Samantha → Dan/);
  assert.match(html, /AI Model Leaderboard/);
  assert.match(html, /Print \/ Save PDF/);
});

test("filterBriefsWithMatchingSetups narrows nested brief setups and mergeRefreshedHistory preserves snapshot on upstream error", () => {
  const longOnly = filterTradingTips(samplePayload.tips, {
    direction: "LONG",
    outcome: "ALL",
    provider: "ALL",
    query: "",
  });
  const narrowed = filterBriefsWithMatchingSetups(samplePayload.briefs, longOnly, true);
  assert.equal(narrowed.length, 1);
  assert.deepEqual(
    narrowed[0].setups.map((s) => s.symbol),
    ["BTC"],
  );

  const loaded = {
    payload: samplePayload,
    feedSource: "github-api" as const,
    fetchedAt: "2026-11-30T19:00:00.000Z",
    error: null,
  };
  const failedRefresh = {
    payload: emptyTradingHistoryPayload(),
    feedSource: "empty-fallback" as const,
    fetchedAt: "2026-11-30T19:05:00.000Z",
    error: "GitHub API HTTP 503",
  };
  const merged = mergeRefreshedHistory(loaded, failedRefresh);
  assert.equal(merged.payload.briefs.length, 1);
  assert.equal(merged.error, "GitHub API HTTP 503");
  assert.equal(merged.fetchedAt, "2026-11-30T19:05:00.000Z");
});
