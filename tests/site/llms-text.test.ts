import assert from "node:assert/strict";
import { test } from "node:test";

import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";
import { AGENTS, PRODUCTS } from "../../src/lib/danslab-data";
import { llmsText } from "../../src/lib/llms-text";
import { PRODUCT_PAGES } from "../../src/lib/product-pages";
import { shareCardFor } from "../../src/lib/share-cards";
import { rssXml } from "../../src/lib/ship-feed";
import { PUBLIC_PAGES } from "../../src/lib/site-nav";
import { productJsonLd } from "../../src/lib/structured-data";
import { VIDEOS } from "../../src/lib/videos";

test("the AI summary lists every product, public page and film, with full addresses", () => {
  const text = llmsText();
  for (const { name } of PRODUCTS) assert.ok(text.includes(`[${name}](https://`), name);
  for (const { id } of PRODUCT_PAGES) assert.ok(text.includes(`danslab.vercel.app/products/${id})`), id);
  for (const { label } of PUBLIC_PAGES) assert.ok(text.includes(`[${label}](https://`), label);
  for (const { title } of VIDEOS) assert.ok(text.includes(title), title);
  assert.doesNotMatch(text, /undefined|\]\(\//);
});

test("nothing written for search engines names a private page or the machines behind the lab", () => {
  const outputs = [llmsText(), rssXml([]), JSON.stringify(sitemap()), JSON.stringify(robots())];
  const machines = AGENTS.flatMap(({ droplet }) => (droplet?.includes("•") ? [droplet] : []));
  for (const output of outputs) {
    for (const secret of ["/tasks", "/audit", ...machines]) assert.ok(!output.includes(secret), `${secret} is mentioned`);
  }
});

test("a product whose page has no button to it is not linked from anything written for machines", () => {
  const closed = PRODUCTS.filter(({ id }) => PRODUCT_PAGES.some((page) => page.id === id && page.cta === null));
  for (const product of closed) {
    const path = `/products/${product.id}`;
    const outputs = [llmsText(), rssXml([]), JSON.stringify(sitemap()), JSON.stringify(productJsonLd(product, path)), JSON.stringify(shareCardFor(path))];
    for (const output of outputs) assert.ok(!output.includes(new URL(product.href).host), `${product.name} is linked`);
  }
});
