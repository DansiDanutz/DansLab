import "./helpers/stub-css";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Products } from "../../src/components/danslab/Products";
import { ProofStrip } from "../../src/components/danslab/ProofStrip";
import { PRODUCTS, STATS } from "../../src/lib/danslab-data";
import { FEATURED_PRODUCTS, PRODUCT_GROUPS } from "../../src/lib/home-products";
import { buildReport } from "../../src/lib/status";

test("the home page shows every product exactly once, each filed in a real group", () => {
  const shown = [...FEATURED_PRODUCTS, ...PRODUCT_GROUPS.flatMap((group) => group.products)].map((product) => product.id);
  assert.deepEqual([...shown].sort(), PRODUCTS.map((product) => product.id).sort());
  assert.ok(PRODUCT_GROUPS.every((group) => group.title !== "New"), "file the new product in src/lib/home-products.ts");
});

test("a card says a product is up only when the live check said so", () => {
  const [first, second] = FEATURED_PRODUCTS;
  const html = renderToStaticMarkup(createElement(Products, { states: { [first.id]: "up", [second.id]: "down" } }));
  assert.equal(html.match(/status-dot--up/g)?.length, 1);
  assert.equal(html.match(/status-dot--down/g)?.length, 1);
  assert.doesNotMatch(renderToStaticMarkup(createElement(Products, {})), /status-dot/, "no check, no claim");
});

test("the channel's live numbers show when YouTube answers", () => {
  assert.match(renderToStaticMarkup(createElement(Products, { youtubeKpi: "1.2K subscribers" })), /1\.2K subscribers/);
});

test("the proof strip shows the merge and repo counts from the data", () => {
  const html = renderToStaticMarkup(createElement(ProofStrip, { report: buildReport([], "2026-12-30T00:00:00Z") }));
  for (const label of ["PRs merged", "Active repos"]) {
    const stat = STATS.find((entry) => entry.label === label);
    assert.ok(stat, label);
    assert.ok(html.replace(/<!-- -->/g, "").includes(`${stat.value.toLocaleString("en-US")}${stat.suffix}</b> ${label}`), label);
  }
  assert.match(html, /status checks are unavailable/);
});
