import { samplePayload } from "../site/helpers/history-sample";
import { expect, test, violationsOf } from "./fixtures";

test("an episode plays only after a press, inside the content policy", async ({ page }) => {
  await page.goto("/videos");
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.getByRole("button", { name: /^Play episode/ }).first().press("Enter");
  const player = page.locator("iframe");
  await expect(player).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
  await expect(player).toBeFocused();
});

/** 25 short and 15 long tips, served in place of the live feed. */
function archive() {
  const [sample] = samplePayload.briefs[0].setups;
  const tips = Array.from({ length: 40 }, (_, i) => ({ ...sample, id: `tip-${i}`, direction: i < 25 ? "SHORT" : "LONG" }));
  return { payload: { ...samplePayload, tips }, feedSource: "github-api", fetchedAt: "2026-12-16T06:00:00.000Z", error: null };
}

test("the history archive extends from the first new tip, filters and prints in full", async ({ page }) => {
  await page.route("**/api/trading-tips", (route) => route.fulfill({ json: archive() }));
  await page.goto("/history");
  await page.getByRole("button", { name: "Refresh Feed" }).click();

  const tips = page.locator(".th-tip-card");
  await expect(page.getByRole("button", { name: "Show all 40" })).toBeVisible();
  await expect(tips).toHaveCount(12);
  await page.getByRole("button", { name: "Show 12 more" }).press("Enter");
  await expect(tips).toHaveCount(24);
  await expect(tips.nth(12)).toBeFocused();

  // A filter starts from its own first page, also when the visitor comes back to it.
  await page.getByRole("button", { name: "SHORT", exact: true }).click();
  await expect(tips).toHaveCount(12);
  await expect(page.getByRole("button", { name: "Show all 25" })).toBeVisible();
  await page.getByRole("button", { name: "All Sides" }).click();
  await expect(page.getByRole("button", { name: "Show all 40" })).toBeVisible();
  await expect(tips).toHaveCount(12);

  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(tips).toHaveCount(40);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(tips).toHaveCount(12);
});

test("the skip link is first and moves focus to the content", async ({ page }) => {
  await page.goto("/lab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /skip/i })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("an agent card opens its details, keeps the focus there and gives it back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const card = page.getByRole("button", { name: /DansLabDoctor/ });
  await card.press("Enter");

  const dialog = page.getByRole("dialog", { name: "DansLabDoctor" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(dialog.getByText("Spend + revenue")).toBeVisible();
  expect(await violationsOf(page)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(card).toBeFocused();

  // A press next to the panel closes it too, on screens wide enough to have such a place.
  await card.click();
  await page.mouse.click(4, 400);
  await expect(dialog).toHaveCount(0);
});

test("an agent on the ecosystem map shows who it works with", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ecosystem");
  await page.locator(".eco-node", { hasText: "Doctor" }).click();
  const details = page.locator(".eco-agent");
  await expect(details).toContainText("DansLabDoctor");
  await expect(details).toContainText("Spend + revenue");
  expect(await violationsOf(page)).toEqual([]);

  await details.getByRole("button", { name: "Close agent details" }).click();
  await expect(details).toHaveCount(0);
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
