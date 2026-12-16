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
  for (const page of inner) {
    const { openGraph, twitter, description } = await metadataFor(page.href);
    assert.ok(openGraph, `${page.href} has no Open Graph data`);
    assert.equal(new URL(String(openGraph.url), SITE_URL).pathname, page.href, `${page.href} og:url`);
    assert.ok(openGraph.title && description, `${page.href} needs a title and a description`);
    assert.ok(JSON.stringify(openGraph.images ?? []).includes("/opengraph-image"), `${page.href} has no share image`);
    assert.equal(twitter?.title, openGraph.title, `${page.href} X card title differs from Open Graph`);
    titles.add(openGraph.title);
  }
  assert.equal(titles.size, inner.length, "two pages share a preview title");
});

test("page titles do not repeat the site name the layout already appends", async () => {
  for (const page of SITE_PAGES.filter((entry) => entry.href !== "/")) {
    const { title } = await metadataFor(page.href);
    assert.equal(typeof title, "string", `${page.href} title`);
    assert.doesNotMatch(String(title), /DansLab/, `${page.href} would read "${String(title)} | DansLab"`);
  }
});

test("the private tasks page stays out of search and out of the public list", async () => {
  const { robots } = await metadataFor("/tasks");
  assert.deepEqual(robots, { index: false, follow: false });
  assert.ok(!PUBLIC_PAGES.some((page) => page.href === "/tasks"));
});
