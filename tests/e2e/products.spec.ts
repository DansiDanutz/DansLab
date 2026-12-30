import { PRODUCT_PAGES } from "../../src/lib/product-pages";
import { cutOffTextOf, expect, test, tinyParagraphsOf, violationsOf } from "./fixtures";

for (const { id, tagline } of PRODUCT_PAGES) {
  test(`/products/${id} loads, fits every screen and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(`/products/${id}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(tagline);

    expect(await tinyParagraphsOf(page), "paragraphs that are too small").toEqual([]);
    expect(await violationsOf(page)).toEqual([]);

    await page.setViewportSize({ width: 320, height: 640 });
    expect(await cutOffTextOf(page), "text cut off at 320px").toEqual([]);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways, "pixels of sideways scrolling").toBe(0);
  });
}

test("the products index leads to a product page, and back", async ({ page }) => {
  await page.goto("/products");
  await page.locator("#main").getByRole("link", { name: /^PhoneExplorer/ }).click();
  await expect(page).toHaveURL(/\/products\/phoneexplorer$/);
  await expect(page.getByRole("link", { name: "Open PhoneExplorer" })).toHaveAttribute("href", "https://phoneexplorerapp.vercel.app");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Products" }).click();
  await expect(page).toHaveURL(/\/products$/);
});

test("a product that does not exist is a 404", async ({ request }) => {
  expect((await request.get("/products/not-a-product")).status()).toBe(404);
});
