import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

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
  type TradingHistoryPayload,
} from "../../src/lib/trading-tips-history";

const samplePayload: TradingHistoryPayload = {
  version: 1,
  updatedAt: "2026-11-30T19:00:00.000Z",
  source: "SemeOS Trading Commander (Mac Studio)",
  scheduleHours: 12,
  siteUrl: "https://danslab.vercel.app/history",
  summary: {
    totalBriefs: 1,
    totalTips: 2,
    actionableTips: 2,
    samanthaSpokenCount: 1,
    winRatePct: 100,
    avgR: 2.5,
    totalR: 2.5,
    resolvedCount: 1,
    openCount: 1,
    bestProvider: "Venice.ai (Direct)",
  },
  scorecard: {
    evaluatedAt: "2026-11-30T19:00:00.000Z",
    overall: {
      totalSetups: 2,
      resolvedCount: 1,
      openCount: 1,
      wins: 1,
      losses: 0,
      tp1Hits: 1,
      tp2Hits: 1,
      slHits: 0,
      winRatePct: 100,
      tp1RatePct: 100,
      tp2RatePct: 100,
      avgR: 2.5,
      totalR: 2.5,
    },
    byProvider: [
      {
        providerUsed: "Venice.ai (Direct)",
        modelUsed: "deepseek-v4-1-flash-1017-uncensored",
        totalSetups: 2,
        resolvedCount: 1,
        openCount: 1,
        wins: 1,
        losses: 0,
        tp1Hits: 1,
        tp2Hits: 1,
        slHits: 0,
        winRatePct: 100,
        tp1RatePct: 100,
        tp2RatePct: 100,
        avgR: 2.5,
        totalR: 2.5,
      },
    ],
    outcomes: [],
  },
  briefs: [
    {
      id: "brief-1",
      generatedAt: "2026-11-30T12:00:00.000Z",
      expiresAt: "2026-12-01T00:00:00.000Z",
      intervalHours: 12,
      providerUsed: "Venice.ai (Direct)",
      modelUsed: "deepseek-v4-1-flash-1017-uncensored",
      fallbackUsed: false,
      marketRegime: "TRENDING_UP",
      headline: "BTC breakout above range highs",
      macroSummary: "Spot ETF inflows remain constructive.",
      zmartySynthesis: "Zmarty 47-indicator alignment bullish 78/100.",
      avoidList: [{ symbol: "DOGE", reason: "Overheated funding" }],
      next12hChecklist: ["Hold 4H close above 95k"],
      sourcesUsed: ["Binance Futures", "Zmarty API"],
      samanthaBriefing: {
        status: "spoken",
        announcedAt: "2026-11-30T12:01:00.000Z",
        en: "Dan, new 12-hour Trading Commander tips from Venice AI. Top setup: BTC long.",
        ro: "Dan, am ponturi noi Trading Commander de la Venice AI. Setup principal: BTC long.",
      },
      setups: [
        {
          id: "brief-1:BTC:LONG",
          briefId: "brief-1",
          generatedAt: "2026-11-30T12:00:00.000Z",
          expiresAt: "2026-12-01T00:00:00.000Z",
          intervalHours: 12,
          providerUsed: "Venice.ai (Direct)",
          modelUsed: "deepseek-v4-1-flash-1017-uncensored",
          marketRegime: "TRENDING_UP",
          symbol: "BTC",
          direction: "LONG",
          conviction: 84,
          timeframe: "12h",
          entryLow: 95000,
          entryHigh: 95600,
          stopLoss: 93800,
          tp1: 98200,
          tp2: 100500,
          riskReward: 2.5,
          maxLeverage: 3,
          invalidation: "4H close below 93800",
          thesis: "Strong spot flow + Zmarty smart long.",
          risks: "Funding heating near 100k.",
          zmartyConfirm: "Zmarty 78/100 bullish",
          snapshotPrice: 95300,
          outcome: {
            status: "TP2_HIT",
            resolved: true,
            hitAt: "2026-11-30T17:00:00.000Z",
            exitPrice: 100500,
            pnlPct: 5.46,
            realizedR: 2.5,
            maxFavorablePct: 5.7,
            maxAdversePct: -0.4,
          },
        },
        {
          id: "brief-1:SOL:SHORT",
          briefId: "brief-1",
          generatedAt: "2026-11-30T12:00:00.000Z",
          expiresAt: "2026-12-01T00:00:00.000Z",
          intervalHours: 12,
          providerUsed: "Abliteration.ai",
          modelUsed: "abliterated-model-large-flash",
          marketRegime: "TRENDING_UP",
          symbol: "SOL",
          direction: "SHORT",
          conviction: 68,
          timeframe: "12h",
          entryLow: 215,
          entryHigh: 218,
          stopLoss: 224,
          tp1: 204,
          tp2: 196,
          riskReward: 2.0,
          maxLeverage: 2,
          invalidation: "4H close above 224",
          thesis: "Mean-reversion fade at upper Bollinger band.",
          risks: "BTC breakout could squeeze alts.",
          zmartyConfirm: "Neutral divergence",
          snapshotPrice: 216.5,
          outcome: {
            status: "OPEN",
            resolved: false,
            hitAt: null,
            exitPrice: 214,
            pnlPct: 1.15,
            realizedR: 0.33,
            maxFavorablePct: 1.8,
            maxAdversePct: -0.6,
          },
        },
      ],
    },
  ],
  tips: [],
};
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
