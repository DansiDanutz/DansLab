import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import sitemap from "../../src/app/sitemap";
import robots from "../../src/app/robots";
import manifest from "../../src/app/manifest";
import { filmPath } from "../../src/lib/films";
import { PRODUCT_PAGES } from "../../src/lib/product-pages";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { VIDEOS } from "../../src/lib/videos";

test("sitemap lists every product, film and page except the private tasks page, exactly once", () => {
  const entries = sitemap();
  const paths = entries.map((e) => new URL(e.url).pathname);
  const expected = [
    ...SITE_PAGES.map((page): string => page.href).filter((href) => href !== "/tasks"),
    ...PRODUCT_PAGES.map(({ id }) => `/products/${id}`),
    ...VIDEOS.map((video) => filmPath(video.id)),
  ];
  assert.deepEqual([...paths].sort(), expected.sort());
  for (const entry of entries) {
    assert.ok(entry.url.startsWith("https://danslab.vercel.app"));
  }
});

test("robots allows crawling and points at the sitemap", () => {
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
  assert.equal(rules?.allow, "/");
  assert.equal(r.sitemap, "https://danslab.vercel.app/sitemap.xml");
});

test("the web manifest names the site and points at icons that exist", () => {
  const { name, icons = [], start_url: startUrl } = manifest();
  assert.equal(name, "DansLab");
  assert.equal(startUrl, "/");
  assert.ok(icons.length > 0);
  for (const icon of icons) {
    assert.ok(existsSync(join(process.cwd(), "src/app", icon.src)), `${icon.src} is missing from src/app`);
  }
});

test("browsers that ask for /favicon.ico get a real icon file", () => {
  const ico = readFileSync(join(process.cwd(), "src/app/favicon.ico"));
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0], "not an ICO header");
});
