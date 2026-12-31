import assert from "node:assert/strict";
import { test } from "node:test";

import { PRODUCTS, YOUTUBE_CHANNEL_URL } from "../../src/lib/danslab-data";
import { SHIPS } from "../../src/lib/lab-data";
import { PRODUCT_PAGES } from "../../src/lib/product-pages";

// Curated flagship set: only polished, live surfaces, one card per product.
const FLAGSHIP_PROJECT_IDS = [
  "adnow",
  "dailystock",
  "danslabvideo",
  "dexty",
  "fakereal",
  "nervix",
  "nervixpay",
  "nervixspace",
  "nervixworld",
  "openplayers",
  "phoneexplorer",
  "preflop",
  "reality",
  "repoaudit",
  "semeos",
  "shikaku",
  "streamstudio",
  "worldcup26",
  "youtube",
  "zmarty",
].sort();

// Same-site pages (e.g. /videos) resolve against the live site.
const SITE_ORIGIN = "https://danslab.vercel.app";
const destination = (href: string) => new URL(href, SITE_ORIGIN);

// Removed as duplicates, placeholders, login-only shells or this site itself.
const EXCLUDED_PROJECT_IDS = [
  "danslab",
  "crawdbot",
  "crawboard",
  "marketplace",
  "zmartrise",
  "pokerclubcluj",
  "pokercluj",
  "pokeragent",
  "livetranslation",
  "dansemenescu",
  "danmatei",
  "scoalafotbal",
  "staticdeployment",
  "danslabtrader",
  "papertrading",
];

test("project grid shows exactly the curated flagship set", () => {
  const ids = PRODUCTS.map((product) => product.id).sort();

  assert.deepEqual(ids, FLAGSHIP_PROJECT_IDS);
  for (const id of EXCLUDED_PROJECT_IDS) {
    assert.ok(!ids.includes(id), `${id} must not be listed`);
  }
});

test("project cards have no duplicate ids, names or destinations", () => {
  const unique = (values: string[]) => new Set(values.map((v) => v.toLowerCase())).size;

  assert.equal(unique(PRODUCTS.map((p) => p.id)), PRODUCTS.length);
  assert.equal(unique(PRODUCTS.map((p) => p.name)), PRODUCTS.length);
  assert.equal(unique(PRODUCTS.map((p) => destination(p.href).hostname.replace(/^www\./, "") + destination(p.href).pathname.replace(/\/$/, ""))), PRODUCTS.length);
});

test("project cards use HTTPS or same-site destinations without placeholders", () => {
  for (const product of PRODUCTS) {
    assert.match(product.href, /^(https:\/\/|\/[a-z])/, `${product.name} must use HTTPS or a same-site path`);
    assert.doesNotMatch(product.href, /danslabtrader/, `${product.name} must not link a retired surface`);
    assert.notEqual(product.href, "#", `${product.name} must not use a placeholder link`);
  }
});

test("flagship products use their canonical public destinations", () => {
  const hrefById = new Map(PRODUCTS.map((product) => [product.id, product.href]));

  assert.equal(hrefById.get("nervix"), "https://nervix.ai");
  assert.equal(hrefById.get("nervixpay"), "https://nervixpay.live");
  assert.equal(hrefById.get("fakereal"), "https://www.fake-real.live");
  assert.equal(hrefById.get("dexty"), "https://dexty.live");
  assert.equal(hrefById.get("repoaudit"), "https://repoaudit.vercel.app");
  assert.equal(hrefById.get("nervixworld"), "https://world.nervixpay.live");
  assert.equal(hrefById.get("nervixspace"), "https://nervix.space");
  assert.equal(hrefById.get("phoneexplorer"), "https://phoneexplorerapp.vercel.app");
  assert.equal(hrefById.get("openplayers"), "https://openplayers.live");
  assert.equal(hrefById.get("youtube"), "https://www.youtube.com/@DansLab-WorldCup");
  assert.equal(hrefById.get("danslabvideo"), "/videos");
});

test("the lab's own YouTube channel is the Dan's Lab series channel, not the football one", () => {
  assert.equal(YOUTUBE_CHANNEL_URL, "https://www.youtube.com/@DansLab-2026");
});

// Opening a NervixPay payment link can create an order. /status and the hourly live check request
// every product address, so none of them, nor any other product link, may lead to a checkout.
test("no product link opens a checkout", () => {
  const links = [
    ...PRODUCTS.map(({ href }) => href),
    ...SHIPS.map(({ url }) => url),
    ...PRODUCT_PAGES.flatMap((page) => page.links.map(({ href }) => href)),
  ];
  assert.deepEqual(links.filter((href) => /\/(?:l|pay|checkout|embed)(?:[/?#]|$)/i.test(href)), []);
});
