import { expect, test } from "./fixtures";

// RepoAudit has no public screenshot, so its page shows the drawn, animated cover.
const PAGE = "/products/repoaudit";

const paused = (cover: SVGSVGElement) => cover.animationsPaused();

test("a drawn cover moves on screen and rests when scrolled away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(PAGE);
  const cover = page.locator(".pp-cover svg").first();
  await cover.scrollIntoViewIfNeeded();
  await expect.poll(() => cover.evaluate(paused)).toBe(false);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => cover.evaluate(paused)).toBe(true);
});

test("a drawn cover stays still when the visitor asks for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);
  const cover = page.locator(".pp-cover svg").first();
  await cover.scrollIntoViewIfNeeded();
  await expect.poll(() => cover.evaluate(paused)).toBe(true);
});
