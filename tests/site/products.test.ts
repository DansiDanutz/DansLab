import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import "./helpers/stub-css";
import { PRODUCTS } from "../../src/lib/danslab-data";
import { FACTS_CHECKED_ON, PRODUCT_GROUPS, PRODUCT_PAGES, productHref } from "../../src/lib/product-pages";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { VIDEOS } from "../../src/lib/videos";

const PAGE_IDS = PRODUCT_PAGES.map((page) => page.id);
const PRODUCT_IDS = PRODUCTS.map((product) => product.id);
// Channels are watched, not used, so their cards lead straight to the videos.
const CHANNELS = ["danslabvideo", "youtube"];
// What a search result shows before it cuts the text off. The layout appends " | DansLab".
const MAX_META_DESCRIPTION = 160;
const MAX_TITLE = 60 - " | DansLab".length;

test("every product except the two channels has exactly one page", () => {
  assert.deepEqual([...PAGE_IDS, ...CHANNELS].sort(), [...PRODUCT_IDS].sort());
});

test("a product link leads to its page, and a channel to its videos", () => {
  assert.equal(productHref("nervix"), "/products/nervix");
  assert.equal(productHref("danslabvideo"), "/videos");
  assert.equal(productHref("youtube"), "https://www.youtube.com/@DansLab-WorldCup");
  assert.equal(productHref("not-a-product"), "/products");
});

test("the products index shows every product once", () => {
  assert.deepEqual(PRODUCT_GROUPS.flatMap((group) => group.ids).sort(), [...PRODUCT_IDS].sort());
});

test("every page answers what it is, who it is for, how it works and where it stops", () => {
  for (const page of PRODUCT_PAGES) {
    assert.ok(page.stage && page.tagline && page.cta !== "", `${page.id} intro`);
    assert.ok(page.summary.length <= MAX_META_DESCRIPTION, `${page.id} summary is ${page.summary.length} characters, too long for a search result`);
    assert.ok(page.title.length <= MAX_TITLE, `${page.id} title is ${page.title.length} characters`);
    assert.equal(page.facts.length, 4, `${page.id} facts fill one row`);
    assert.ok(page.audience.length >= 2 && page.steps.length >= 3 && page.features.length >= 3, `${page.id} sections`);
    assert.ok(page.limits.length >= 1, `${page.id} names no limits`);
  }
});

test("related products are other products that have a page", () => {
  for (const page of PRODUCT_PAGES) {
    assert.equal(new Set(page.related).size, page.related.length, `${page.id} repeats a related product`);
    for (const id of page.related) assert.ok(id !== page.id && PAGE_IDS.includes(id), `${page.id} relates to ${id}`);
  }
});

test("links are HTTPS or lead to a page of this site", () => {
  const sitePaths: readonly string[] = SITE_PAGES.map((page) => page.href);
  for (const page of PRODUCT_PAGES) {
    for (const { href } of page.links) assert.ok(href.startsWith("https://") || sitePaths.includes(href), `${page.id}: ${href}`);
  }
});

// Width and height sit in the VP8 header; a wrong pair would stretch the picture.
function webpSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  assert.equal(bytes.toString("latin1", 8, 16), "WEBPVP8 ", `${file} is not a lossy WebP`);
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

test("every screenshot exists, is described and has its real size", () => {
  for (const { id, shots } of PRODUCT_PAGES) {
    for (const { src, width, height, alt, caption } of shots) {
      const file = join(process.cwd(), "public", src);
      assert.ok(existsSync(file), `${id}: ${src} is missing`);
      assert.deepEqual(webpSize(file), { width, height }, src);
      assert.ok(alt.length > 20 && caption, `${src} needs alt text and a caption`);
    }
  }
});

test("a film on a product page is one of the lab's episodes", () => {
  for (const { id, videoId } of PRODUCT_PAGES) {
    if (videoId) assert.ok(VIDEOS.some((video) => video.id === videoId), `${id}: ${videoId}`);
  }
});

// Product sites advertise some of these. Nobody here has verified them, so they stay off this one.
test("product pages repeat no win rates, user counts or testimonials", () => {
  const copy = JSON.stringify(PRODUCT_PAGES);
  assert.doesNotMatch(copy, /win[- ]rate|\d%\+? accura|[\d,]+\+? (?:traders|users|customers|subscribers|agents)|testimonial/i);
  assert.match(FACTS_CHECKED_ON, /^\d{4}-\d{2}-\d{2}$/);
});

test("each product page has its own title, address and description", async () => {
  const { generateMetadata, generateStaticParams } = await import("../../src/app/products/[slug]/page");
  const slugs = generateStaticParams().map(({ slug }) => slug);
  assert.deepEqual(slugs, PAGE_IDS);
  const titles = new Set<unknown>();
  for (const slug of slugs) {
    const { title, description, alternates } = await generateMetadata({ params: Promise.resolve({ slug }) });
    assert.equal(alternates?.canonical, `/products/${slug}`);
    assert.ok(description, slug);
    titles.add(title);
  }
  assert.equal(titles.size, slugs.length);
});
