import AxeBuilder from "@axe-core/playwright";

import { SITE_PAGES } from "../../src/lib/site-nav";
import { expect, test } from "./fixtures";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

for (const { href } of SITE_PAGES) {
  test(`${href} loads, fits the screen and is accessible`, async ({ page }) => {
    // Text fading in has too little contrast for a moment; check the settled page.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(href);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1:visible")).toHaveCount(1);

    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways, "pixels of sideways scrolling").toBe(0);

    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
  });
}

test("an unknown address shows the 404 page", async ({ page, problems }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/not found/i);
  // Chrome logs the 404 itself; anything else would still be a problem.
  const others = problems.filter((problem) => !/status of 404/.test(problem));
  problems.splice(0, problems.length, ...others);
});
