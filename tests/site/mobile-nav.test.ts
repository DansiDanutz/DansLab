import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Nav } from "../../src/components/danslab/Nav";
import { MAIN_MENU, MORE_MENU, SITE_PAGES } from "../../src/lib/site-nav";

// How the panels open and close is checked in a browser: tests/e2e/home.spec.ts.
const html = renderToStaticMarkup(createElement(Nav));

test("the header links every page once, with Home as the logo and Contact as the button", () => {
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href);
  for (const { href } of SITE_PAGES) assert.equal(links.filter((link) => link === href).length, 1, href);
  assert.match(html, /class="dl-nav-cta"[^>]*href="\/contact"[^>]*>Talk to Dan</);
});

test("the header itself stays short", () => {
  assert.ok(MAIN_MENU.length >= 3 && MAIN_MENU.length <= 6, `${MAIN_MENU.length} pages do not fit on one line`);
  assert.equal(MAIN_MENU.length + MORE_MENU.length, SITE_PAGES.length - 2);
});

test("both menu buttons name the panel they control and start closed", () => {
  for (const id of ["dl-nav-links", "dl-nav-more"]) {
    assert.match(html, new RegExp(`<button[^>]*aria-expanded="false"[^>]*aria-controls="${id}"`), id);
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
});
