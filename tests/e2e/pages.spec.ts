import { GUIDE_CHAPTERS } from "../../src/lib/ggpoker-guide/data";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { expect, test, tinyParagraphsOf, violationsOf } from "./fixtures";

for (const { href } of SITE_PAGES) {
  test(`${href} loads, fits the screen and is accessible`, async ({ page }) => {
    // Text fading in has too little contrast for a moment; check the settled page.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(href);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1:visible")).toHaveCount(1);

    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways, "pixels of sideways scrolling").toBe(0);

    expect(await tinyParagraphsOf(page), "paragraphs that are too small").toEqual([]);
    expect(await violationsOf(page)).toEqual([]);
  });
}

test("the showcase page outside the app is accessible too", async ({ page }) => {
  await page.goto("/showcase.html");
  expect(await violationsOf(page)).toEqual([]);
});

test("every chapter of the poker guide is accessible, sources opened", async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const { id } of GUIDE_CHAPTERS) {
    await page.goto(`/GGPokerAdmin#${id}`);
    await expect(page.locator(`#gg-chapter-${id}`)).toBeVisible();
    await page.evaluate(() => document.querySelectorAll("details").forEach((details) => details.setAttribute("open", "")));
    expect(await tinyParagraphsOf(page), id).toEqual([]);
    expect(await violationsOf(page), id).toEqual([]);
  }
});

test("an unknown address shows the 404 page", async ({ page, problems }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/not found/i);
  // Chrome logs the 404 itself; anything else would still be a problem.
  const others = problems.filter((problem) => !/status of 404/.test(problem));
  problems.splice(0, problems.length, ...others);
});
