import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SkipLink } from "../../src/components/danslab/SkipLink";

const ROOT = process.cwd();
const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
const MIN_TEXT_CONTRAST = 4.5; // WCAG 2.2 AA, normal text

function token(name: string): string {
  const value = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
  assert.ok(value, `--${name} is not a hex colour in globals.css`);
  return value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test("every grey used for text is readable on every page background", () => {
  for (const ink of ["ink", "ink-dim", "ink-mute", "ink-faint"]) {
    for (const background of ["bg", "bg-1", "bg-2", "bg-3", "bg-elev"]) {
      const ratio = contrast(token(ink), token(background));
      assert.ok(ratio >= MIN_TEXT_CONTRAST, `--${ink} on --${background} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("white button text stays readable, also while the mouse is over the button", () => {
  for (const background of ["dl-accent", "dl-accent-hover"]) {
    const ratio = contrast("#ffffff", token(background));
    assert.ok(ratio >= MIN_TEXT_CONTRAST, `white on --${background} is ${ratio.toFixed(2)}:1`);
  }
});

test("the greys keep their order, so muted text still looks quieter", () => {
  const levels = ["ink", "ink-dim", "ink-mute", "ink-faint"].map((name) => luminance(token(name)));
  assert.deepEqual(levels, [...levels].sort((a, b) => b - a));
});

// global-error.tsx replaces the layout when the layout fails, so it has to bring its own.
test("only the two documents render <main>, so no page nests a second one", () => {
  const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
  const withMain = files.filter((file) => /<main[\s>]/.test(readFileSync(join(ROOT, "src", file), "utf8")));
  assert.deepEqual(withMain.sort(), ["app/global-error.tsx", "app/layout.tsx"]);
});

test("keyboard users can skip the menu", () => {
  const layout = readFileSync(join(ROOT, "src/app/layout.tsx"), "utf8");
  assert.match(renderToStaticMarkup(createElement(SkipLink)), /^<a [^>]*href="#main"[^>]*>Skip to content<\/a>$/);
  assert.match(layout, /<SkipLink \/>[\s\S]*<Nav \/>[\s\S]*<main id="main"/);
});
