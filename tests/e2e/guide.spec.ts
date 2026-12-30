import type { Page } from "@playwright/test";

import { GUIDE_CHAPTERS } from "../../src/lib/ggpoker-guide/data";
import { expect, test } from "./fixtures";

const [first, second] = GUIDE_CHAPTERS;

/** On a phone the search and the chapters are behind a button. */
async function openContents(page: Page): Promise<void> {
  const toggle = page.getByRole("button", { name: /^Cuprins/ });
  if (await toggle.isVisible()) await toggle.click();
}

test("search works without diacritics and opens the place it found", async ({ page }) => {
  await page.goto("/GGPokerAdmin");
  await openContents(page);
  const search = page.getByRole("searchbox", { name: "Caută în ghid" });
  await search.fill("SOLICITARI");
  const results = page.locator(".gg-search-results a");
  await expect(results.first()).toBeVisible();

  const target = await results.first().getAttribute("href");
  await results.first().click();
  await expect(page).toHaveURL(new RegExp(`${target}$`));
  await expect(page.locator(".gg-article :focus")).toBeVisible();

  await openContents(page);
  await search.fill("zzzz");
  await expect(page.getByText("Niciun rezultat încă.")).toBeVisible();
});

test("the next chapter opens, and Back returns to the one before", async ({ page }) => {
  await page.goto(`/GGPokerAdmin#${first.id}`);
  await page.getByRole("navigation", { name: "Capitolul anterior și următor" }).getByRole("link", { name: second.title }).click();
  await expect(page.locator(`#gg-chapter-${second.id}`)).toBeVisible();
  await expect(page.locator(".gg-article h1")).toBeFocused();
  await page.goBack();
  await expect(page.locator(`#gg-chapter-${first.id}`)).toBeVisible();
});

test("a chapter marked as read is still read after a reload", async ({ page }) => {
  await page.goto(`/GGPokerAdmin#${second.id}`);
  // The server sends the first chapter; the browser then opens the one in the address.
  await expect(page.locator(`#gg-chapter-${second.id}`)).toBeVisible();
  await page.getByRole("button", { name: "Marchează ca citit" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Capitol citit" })).toHaveAttribute("aria-pressed", "true");
  await openContents(page);
  await expect(page.getByRole("progressbar", { name: `1 din ${GUIDE_CHAPTERS.length} capitole citite` })).toBeVisible();
});

test("an address that names no chapter opens the introduction", async ({ page }) => {
  await page.goto("/GGPokerAdmin#%E0%A4%A");
  await expect(page.locator(`#gg-chapter-${first.id}`)).toBeVisible();
});

test("the practice calculator converts amounts and refuses the rest", async ({ page }) => {
  await page.goto("/GGPokerAdmin#exercitii");
  const amount = page.getByLabel("Valoare demonstrativă");
  await amount.fill("12,5");
  await expect(page.locator(".gg-conversions")).toContainText("1.250");
  await amount.fill("-3");
  await expect(amount).toHaveAttribute("aria-invalid", "true");
});
