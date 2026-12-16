import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// tsconfig keeps JSX as-is, so the nav is checked as source rather than rendered.
const nav = readFileSync(new URL("../../src/components/danslab/Nav.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

// Below this width the 13 links do not fit on one line, so the button takes over.
const COMPACT_NAV_QUERY = "@media (max-width: 1360px)";
const compactNavBlock = css.slice(css.indexOf(COMPACT_NAV_QUERY), css.indexOf("@media (max-width: 1100px)"));

test("screens too narrow for the full menu get a button that exposes every page link", () => {
  assert.ok(css.includes(COMPACT_NAV_QUERY), "the compact menu breakpoint moved");
  assert.match(nav, /className="dl-nav-toggle"/, "no menu button in the nav");
  assert.match(nav, /aria-expanded=\{open\}/, "menu button does not report its state");
  assert.match(nav, /aria-controls="dl-nav-links"/, "menu button is not tied to the links");
  assert.match(nav, /id="dl-nav-links"/);
  assert.match(compactNavBlock, /\.dl-nav-toggle\s*\{[^}]*display:\s*inline-flex/, "menu button stays hidden on narrow screens");
  assert.match(compactNavBlock, /\.dl-nav-links\.is-open\s*\{[^}]*display:\s*flex/, "open menu never shows the links");
});

test("the phone menu closes after navigating or pressing Escape", () => {
  assert.match(nav, /if \(menuPath !== pathname\) \{\s*setMenuPath\(pathname\);\s*setOpen\(false\);/, "menu stays open on the next page");
  assert.match(nav, /e\.key !== "Escape"/, "Escape does not close the menu");
  assert.match(nav, /toggleRef\.current\?\.focus\(\)/, "Escape drops keyboard focus instead of returning it to the button");
});

test("View Projects closes the menu even though only the hash changes", () => {
  const cta = nav.slice(nav.indexOf('href="/#dl-products"'), nav.indexOf("View Projects"));
  assert.match(cta, /onClick=\{\(\) => setOpen\(false\)\}/, "menu stays open over the projects section");
});

test("the menu renders the shared page list", () => {
  assert.match(nav, /from "@\/lib\/site-nav"/);
  assert.match(nav, /SITE_PAGES\.map\(/);
});
