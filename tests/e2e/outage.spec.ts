import { SITE_PAGES } from "../../src/lib/site-nav";
import { expect, test, violationsOf } from "./fixtures";

// Runs against a server that can reach no other server (see playwright.config.ts).

test("the archive says that it cannot be read, instead of claiming that it is empty", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/history");
  await expect(page.getByRole("heading", { name: "The archive cannot be read right now" })).toBeVisible();
  await expect(page.getByText("Total Tips Logged")).toHaveCount(0);
  await expect(page.getByText(/fetch failed|HTTP \d/)).toHaveCount(0);
  expect(await violationsOf(page)).toEqual([]);

  // Pressing the button during the outage keeps the notice and gives the button back.
  const refresh = page.getByRole("button", { name: "Refresh Feed" });
  await refresh.click();
  await expect(refresh).toBeEnabled();
  await expect(page.getByRole("heading", { name: "The archive cannot be read right now" })).toBeVisible();
});

test("no page breaks while every feed is down", async ({ page }) => {
  test.slow();
  for (const { href } of SITE_PAGES) {
    const response = await page.goto(href);
    expect(response?.status(), href).toBe(200);
    await expect(page.locator("h1:visible"), href).toHaveCount(1);
  }
});

test("without a login configured, the audit page stays closed", async ({ request }) => {
  const response = await request.get("/audit", { headers: { authorization: `Basic ${btoa("dan:guess")}` } });
  expect(response.status()).toBe(503);
  expect(await response.text()).not.toContain("<table");
});

test("a film too new for our own list is reported as unavailable, not as missing", async ({ request }) => {
  const unavailable = await request.get("/videos/newUpload01");
  expect(unavailable.status()).toBe(500);
  expect((await request.get("/videos/no-such-film")).status()).toBe(404);
});
