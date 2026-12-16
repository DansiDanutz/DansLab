import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { samplePayload } from "./helpers/history-sample";
import { BriefCard } from "../../src/components/history/cards";
import { TradingTipsHistoryView } from "../../src/components/history/TradingTipsHistoryView";
import { filterTradingTips, parseTradingHistoryPayload, type TradingHistoryPayload } from "../../src/lib/trading-tips-history";

// The feed is written by another machine, so one bad entry must not take the whole page down.
const BAD_VALUES = [undefined, null, {}, [], "text", 5, true];

const realError = console.error;
afterEach(() => {
  console.error = realError;
});

const brief = samplePayload.briefs[0];
const tip = brief.setups[0];
const scorecard = samplePayload.scorecard!;
const good: TradingHistoryPayload = { ...samplePayload, tips: brief.setups };

function render(raw: unknown): string {
  const payload = parseTradingHistoryPayload(raw);
  assert.ok(payload);
  const initial = { payload, feedSource: "github-api" as const, fetchedAt: "2026-12-01T00:00:00.000Z", error: null };
  return renderToStaticMarkup(createElement(TradingTipsHistoryView, { initial }));
}

function withEveryFieldBroken(entry: object, check: (broken: object, label: string) => void): void {
  for (const key of Object.keys(entry)) {
    for (const value of BAD_VALUES) check({ ...entry, [key]: value }, `${key} = ${JSON.stringify(value)}`);
  }
}

test("a tip with any field broken never crashes the page, and the other tips stay", () => {
  console.error = () => {};
  withEveryFieldBroken(tip, (broken, label) => {
    const html = render({ ...good, tips: [broken, { ...tip, id: "kept", symbol: "KEPT" }] });
    assert.ok(html.includes("KEPT/USDT"), label);
  });
});

// The brief as the "By 12h Brief" tab shows it, in both languages; null when the parser skipped it.
function renderBrief(raw: object): string | null {
  const parsed = parseTradingHistoryPayload({ ...good, briefs: [raw] })?.briefs[0];
  if (!parsed) return null;
  return (["en", "ro"] as const)
    .map((lang) => renderToStaticMarkup(createElement(BriefCard, { brief: parsed, lang, onLang: () => {} })))
    .join("");
}

test("a brief with any field broken never crashes either tab", () => {
  console.error = () => {};
  const check = (broken: object, label: string) => {
    assert.ok(render({ ...good, briefs: [broken, { ...brief, id: "kept" }] }).includes("/USDT"), label);
    renderBrief(broken);
  };
  withEveryFieldBroken(brief, check);
  assert.ok(brief.samanthaBriefing);
  withEveryFieldBroken(brief.samanthaBriefing, (broken, label) => check({ ...brief, samanthaBriefing: broken }, label));
  for (const value of BAD_VALUES) {
    check({ ...brief, avoidList: [value] }, "avoidList entry");
    check({ ...brief, next12hChecklist: [value] }, "checklist entry");
  }
});

test("entries that only miss what the page can do without are still shown", () => {
  console.error = (message: string) => assert.fail(message);
  for (const value of [undefined, null]) {
    const plainTip = { ...tip, symbol: "PLAIN", outcome: value, thesis: value, risks: value, zmartyConfirm: value };
    assert.match(render({ ...good, tips: [plainTip] }), /PLAIN\/USDT/);
    assert.ok(renderBrief({ ...brief, samanthaBriefing: value }));
    const note = { status: value, announcedAt: value, en: "Only English", ro: value };
    assert.match(renderBrief({ ...brief, samanthaBriefing: note }) ?? "", /Only English/);
  }
});

test("searching for a word never matches a text the tip does not have", () => {
  const search = (query: string, missing: undefined | null) => {
    const tips = parseTradingHistoryPayload({ ...good, tips: [{ ...tip, thesis: missing, zmartyConfirm: missing }] })!.tips;
    return filterTradingTips(tips, { direction: "ALL", outcome: "ALL", provider: "ALL", query }).length;
  };
  assert.equal(search("undefined", undefined), 0);
  assert.equal(search("null", null), 0);
  assert.equal(search(tip.symbol, null), 1);
});

test("a brief keeps its good setups and loses the broken ones", () => {
  console.error = () => {};
  const payload = parseTradingHistoryPayload({ ...good, briefs: [{ ...brief, setups: [null, tip, { id: "x" }] }] });
  assert.deepEqual(payload?.briefs[0].setups, [tip]);
});

test("a scorecard with any field broken never crashes the page", () => {
  withEveryFieldBroken(scorecard, (broken) => render({ ...good, scorecard: broken }));
  withEveryFieldBroken(scorecard.byProvider[0], (broken) =>
    render({ ...good, scorecard: { ...scorecard, byProvider: [broken] } }),
  );
});

test("skipped entries are logged, and a good feed logs nothing", () => {
  const logged: string[] = [];
  console.error = (message: string) => logged.push(message);
  parseTradingHistoryPayload(good);
  assert.deepEqual(logged, []);
  const payload = parseTradingHistoryPayload({ ...good, tips: [null, ...good.tips] });
  assert.deepEqual(payload?.tips, good.tips);
  assert.match(logged.join("\n"), /skipped 1 malformed tips/);
});

test("results are labelled as simulated, never as realized", () => {
  const html = render(good);
  assert.match(html, /Simulated Win Rate/);
  assert.match(html, /not real trades/);
  assert.doesNotMatch(html, /Realized/i);
});
