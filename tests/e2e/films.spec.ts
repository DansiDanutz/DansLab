import { VIDEOS } from "../../src/lib/videos";
import { cutOffTextOf, expect, test, tinyParagraphsOf, violationsOf } from "./fixtures";

test("a film has its own page, reached from the list", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const [, film] = VIDEOS;
  await page.goto("/videos");
  await page.getByRole("link", { name: film.title }).click();
  await expect(page).toHaveURL(`/videos/${film.id}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: `Play episode: ${film.title}` })).toBeVisible();
  expect(await cutOffTextOf(page)).toEqual([]);
  expect(await tinyParagraphsOf(page)).toEqual([]);
  expect(await violationsOf(page)).toEqual([]);
});

test("a film that does not exist is a 404", async ({ page, problems }) => {
  const response = await page.goto("/videos/no-such-film");
  expect(response?.status()).toBe(404);
  problems.length = 0; // Chrome logs the 404 itself
});
