import type { APIRequestContext } from "@playwright/test";

import { SITE_PAGES } from "../../src/lib/site-nav";
import { expect, test } from "./fixtures";

// Reads the HTML the server sends, so it holds for any design of the pages.
test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "the HTML is the same on a phone"));

// The guide has its own addresses after the #; guide.spec.ts opens them.
const OWN_HASHES = "/GGPokerAdmin";

const attributes = (html: string, name: string): string[] =>
  [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, "g"))].map(([, value]) => value.replaceAll("&amp;", "&"));

async function read(request: APIRequestContext, path: string): Promise<{ status: number; html: string }> {
  const response = await request.get(path);
  return { status: response.status(), html: await response.text() };
}

test("every link inside the site leads to a page, and to a place that exists on it", async ({ request, baseURL }) => {
  const pages = new Map<string, { status: number; html: string }>();
  const open = async (path: string) => {
    const known = pages.get(path) ?? (await read(request, path));
    pages.set(path, known);
    return known;
  };

  const broken: string[] = [];
  for (const { href: from } of SITE_PAGES) {
    const { html } = await open(from);
    const links = [...html.matchAll(/<a\s[^>]*>/g)].flatMap(([tag]) => attributes(tag, "href"));
    for (const link of new Set(links)) {
      const url = new URL(link, `${baseURL}${from}`);
      if (url.origin !== baseURL) continue;
      const { status, html: target } = await open(url.pathname + url.search);
      if (status !== 200) broken.push(`${from}: ${link} answers ${status}`);
      else if (url.hash.length > 1 && url.pathname !== OWN_HASHES && !attributes(target, "id").includes(decodeURIComponent(url.hash.slice(1)))) {
        broken.push(`${from}: nothing on the page has the id in ${link}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test("every image, script, style and font a page asks for is there", async ({ page, baseURL }) => {
  test.slow();
  const missing: string[] = [];
  page.on("response", (response) => {
    if (response.url().startsWith(`${baseURL}/`) && response.status() >= 400) missing.push(`${response.status()} ${response.url()}`);
  });
  for (const { href } of SITE_PAGES) await page.goto(href, { waitUntil: "load" });
  expect(missing).toEqual([]);
});
