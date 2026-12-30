import { expect, test, violationsOf } from "./fixtures";

const FEED = "**/functions/v1/*";

test("the trading viewer says when its feed is down", async ({ page, problems }) => {
  await page.route(FEED, (route) => route.fulfill({ status: 503, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, json: { error: "Public history unavailable" } }));
  await page.goto("/viewer.html");
  await expect(page.locator("#freshness")).toContainText("Refresh failed");
  await expect(page.locator("#refresh")).toBeEnabled();
  expect(await violationsOf(page)).toEqual([]);
  // Chrome logs the 503 itself; anything else would still be a problem.
  problems.splice(0, problems.length, ...problems.filter((problem) => !/status of 503/.test(problem)));
});

test("the trading viewer gives up on a feed that never answers", async ({ page }) => {
  await page.route(FEED, () => {});
  await page.goto("/viewer.html");
  await expect(page.locator("#refresh")).toBeDisabled();
  await expect(page.locator("#freshness")).toContainText("Refresh failed", { timeout: 25_000 });
  await expect(page.locator("#refresh")).toBeEnabled();
});
