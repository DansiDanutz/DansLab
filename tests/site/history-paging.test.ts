import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { TradingTipsHistoryView } from "../../src/components/history/TradingTipsHistoryView";
import { samplePayload } from "./helpers/history-sample";

// The archive grows by two briefs a day, so the page must not render all of it at once.
function renderArchive(tipCount: number): string {
  const [sample] = samplePayload.briefs[0].setups;
  const tips = Array.from({ length: tipCount }, (_, i) => ({ ...sample, id: `tip-${i}` }));
  const payload = { ...samplePayload, tips };
  const initial = { payload, feedSource: "github-api", fetchedAt: "", error: null } as const;
  return renderToStaticMarkup(createElement(TradingTipsHistoryView, { initial }));
}

const cardCount = (html: string): number => html.match(/<article class="th-tip-card/g)?.length ?? 0;

test("a long archive opens with the newest tips and offers the rest", () => {
  const html = renderArchive(71);
  assert.equal(cardCount(html), 12);
  assert.match(html, /<button[^>]*>Show 12 more<\/button>/);
  assert.match(html, /<button[^>]*>Show all 71<\/button>/);
  assert.match(html, /All Tips Print Feed \(71\)/, "the count still covers the whole archive");
});

test("the last page names what is really left, and a short archive has no button", () => {
  assert.match(renderArchive(15), /Show 3 more/);
  assert.equal(cardCount(renderArchive(12)), 12);
  assert.doesNotMatch(renderArchive(12), /Show \d+ more/);
});
