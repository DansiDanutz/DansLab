import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ProductCover } from "../../src/components/products/ProductCover";
import { PRODUCTS } from "../../src/lib/danslab-data";

// Read the art registries as source so the test needs no JSX runtime.
const registryKeys = (file: string, exportName: string) => {
  const source = readFileSync(new URL(`../../src/components/danslab/${file}`, import.meta.url), "utf8");
  const body = source.slice(source.indexOf(`export const ${exportName}`));
  return new Set([...body.matchAll(/^\s+([a-z0-9]+):\s+[A-Z]\w+,$/gm)].map((m) => m[1]));
};

test("every product card has cover art instead of the placeholder", () => {
  const keys = new Set([
    ...registryKeys("ProductArt.tsx", "ProductArt"),
    ...registryKeys("ProductCovers.tsx", "ProductCovers"),
  ]);

  for (const product of PRODUCTS) {
    assert.ok(keys.has(product.id), `${product.name} is missing cover art`);
  }
});

test("a cover is drawn for every product, from either registry", () => {
  for (const product of PRODUCTS) {
    assert.match(renderToStaticMarkup(createElement(ProductCover, { id: product.id, color: product.color })), /<svg|<img/, product.name);
  }
});

test("animated covers pause for reduced-motion users", () => {
  const covers = readFileSync(new URL("../../src/components/danslab/ProductCovers.tsx", import.meta.url), "utf8");

  assert.match(covers, /prefers-reduced-motion: reduce/);
  assert.match(covers, /pauseAnimations\(\)/);
  assert.match(covers, /<svg ref=\{svgRef\}/);
});

// A figure drawn into cover art reads as a result the product achieved.
test("cover art makes no performance or earnings claims", () => {
  const art = ["ProductArt.tsx", "ProductCovers.tsx"]
    .map((file) => readFileSync(new URL(`../../src/components/danslab/${file}`, import.meta.url), "utf8"))
    .join("");
  assert.doesNotMatch(art, /WIN RATE|\bPNL\b|\+\$\d/i);
});
