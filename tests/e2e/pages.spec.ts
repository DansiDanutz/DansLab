import { GUIDE_CHAPTERS } from "../../src/lib/ggpoker-guide/data";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { cutOffTextOf, expect, test, tinyParagraphsOf, violationsOf } from "./fixtures";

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

// 320px is the smallest phone, and what a laptop shows at 400% zoom.
test("nothing is cut off on a 320px screen", async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [...SITE_PAGES.map(({ href }) => href), "/showcase.html"]) {
    await page.goto(path);
    expect(await cutOffTextOf(page), path).toEqual([]);
  }
});

test("the showcase page outside the app is accessible too", async ({ page }) => {
  await page.goto("/showcase.html");
  expect(await violationsOf(page)).toEqual([]);
});

// One test per chapter, so they run side by side.
for (const { id } of GUIDE_CHAPTERS) {
  test(`poker guide chapter ${id} is accessible, sources opened`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/GGPokerAdmin#${id}`);
    await expect(page.locator(`#gg-chapter-${id}`)).toBeVisible();
    await page.evaluate(() => document.querySelectorAll("details").forEach((details) => details.setAttribute("open", "")));
    expect(await tinyParagraphsOf(page)).toEqual([]);
    expect(await violationsOf(page)).toEqual([]);
  });
}

test("the poker guide's own skip link is not hidden behind the header", async ({ page }) => {
  await page.goto("/GGPokerAdmin");
  const skip = page.getByRole("link", { name: "Sari la capitol" });
  await skip.focus();
  // A click that something else would catch fails here.
  await skip.click({ trial: true, timeout: 5000 });
});

test("an unknown address shows the 404 page", async ({ page, problems }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/not found/i);
  // Chrome logs the 404 itself; anything else would still be a problem.
  const others = problems.filter((problem) => !/status of 404/.test(problem));
  problems.splice(0, problems.length, ...others);
});
