import { expect, test } from "./fixtures";

test("an episode plays only after a press, inside the content policy", async ({ page }) => {
  await page.goto("/videos");
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.getByRole("button", { name: /^Play episode/ }).first().press("Enter");
  const player = page.locator("iframe");
  await expect(player).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
  await expect(player).toBeFocused();
});

test("the history archive opens short, extends, filters and prints in full", async ({ page }) => {
  await page.goto("/history");
  const tips = page.locator(".th-tip-card");
  const more = page.getByRole("button", { name: /^Show \d+ more$/ });
  // The feed is read from GitHub while serving; when it does not answer there is nothing to page.
  test.skip((await more.count()) === 0, "the live feed is empty right now");

  await expect(tips).toHaveCount(12);
  await more.press("Enter");
  expect(await tips.count()).toBeGreaterThan(12);
  await expect(tips.nth(12)).toBeFocused();

  const archive = Number(/\d+/.exec((await page.getByRole("button", { name: /^Show all/ }).textContent()) ?? "")?.[0] ?? 0);
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  if (archive) await expect(tips).toHaveCount(archive);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));

  await page.getByRole("button", { name: "SHORT", exact: true }).click();
  expect(await tips.count()).toBeLessThanOrEqual(12);
  await expect(page.locator(".th-tip-card.is-long")).toHaveCount(0);
});

test("the skip link is first and moves focus to the content", async ({ page }) => {
  await page.goto("/lab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /skip/i })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("a contact topic fills in the message", async ({ page }) => {
  await page.goto("/contact");
  const topic = page.locator(".contact-intent").nth(1);
  await topic.click();
  await expect(topic).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#c-message")).not.toHaveValue("");
});

test("the phone menu opens, closes with Escape and navigates", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "wide screens show the links directly");
  await page.goto("/status");
  const toggle = page.locator(".dl-nav-toggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Story", exact: true }).click();
  await expect(page).toHaveURL(/\/story$/);
});
