import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import type { Metadata } from "next";

import "./helpers/stub-css";
import { PUBLIC_PAGES, SITE_PAGES } from "../../src/lib/site-nav";
import { SITE_URL } from "../../src/lib/site";

// A client page cannot export metadata, so its folder has a layout that does.
async function metadataFor(href: string): Promise<Metadata> {
  const folder = href === "/" ? "" : `${href}/`.slice(1);
  for (const file of ["page.tsx", "layout.tsx"]) {
    if (href === "/" && file === "layout.tsx") continue;
    const url = new URL(`../../src/app/${folder}${file}`, import.meta.url);
    if (!existsSync(url)) continue;
    const loaded = (await import(url.href)) as { metadata?: Metadata };
    if (loaded.metadata) return loaded.metadata;
  }
  throw new Error(`${href} exports no metadata`);
}

const inner = PUBLIC_PAGES.filter((page) => page.href !== "/");

test("every public page has its own canonical URL", async () => {
  for (const page of PUBLIC_PAGES) {
    const metadata = await metadataFor(page.href);
    assert.equal(metadata.alternates?.canonical, page.href, `${page.href} canonical`);
  }
});

test("a shared link to any inner page previews that page, not the homepage", async () => {
  const titles = new Set<unknown>();
  const images = new Set<string>();
  for (const page of inner) {
    const { openGraph, twitter, description } = await metadataFor(page.href);
    assert.ok(openGraph, `${page.href} has no Open Graph data`);
    assert.equal(new URL(String(openGraph.url), SITE_URL).pathname, page.href, `${page.href} og:url`);
    assert.ok(openGraph.title && description, `${page.href} needs a title and a description`);
    const image = JSON.stringify(openGraph.images ?? []).match(/\/og\/[a-z0-9-]+\.png/)?.[0];
    assert.ok(image && image !== "/og/home.png", `${page.href} has no share image of its own: add it to PAGE_CARDS`);
    images.add(image);
    assert.equal(twitter?.title, openGraph.title, `${page.href} X card title differs from Open Graph`);
    titles.add(openGraph.title);
  }
  assert.equal(titles.size, inner.length, "two pages share a preview title");
  assert.equal(images.size, inner.length, "two pages share a preview image");
});

test("page titles do not repeat the site name the layout already appends", async () => {
  for (const page of SITE_PAGES.filter((entry) => entry.href !== "/")) {
    const { title } = await metadataFor(page.href);
    assert.equal(typeof title, "string", `${page.href} title`);
    assert.doesNotMatch(String(title), /DansLab/, `${page.href} would read "${String(title)} | DansLab"`);
  }
});

// Longer ones are cut off in search results.
test("titles and descriptions fit in a search result", async () => {
  for (const page of inner) {
    const { title, description } = await metadataFor(page.href);
    assert.ok(`${title} | DansLab`.length <= 60, `${page.href} title is too long`);
    assert.ok(String(description).length <= 160, `${page.href} description is ${String(description).length} characters`);
  }
});

test("every public page links the feed", async () => {
  for (const page of PUBLIC_PAGES) {
    const { alternates } = await metadataFor(page.href);
    assert.ok(alternates?.types?.["application/rss+xml"], `${page.href} does not link the feed`);
  }
});

test("the private tasks page stays out of search and out of the public list", async () => {
  const { robots } = await metadataFor("/tasks");
  assert.deepEqual(robots, { index: false, follow: false });
  assert.ok(!PUBLIC_PAGES.some((page) => page.href === "/tasks"));
});
