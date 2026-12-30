import { TOPICS } from "../../src/lib/contact";
import { expect, test, violationsOf } from "./fixtures";

test("the first screen says who Dan is and gives a way to reach Dan", async ({ page }) => {
  await page.goto("/");
  for (const target of [page.locator("h1"), page.getByText("Dan Semenescu", { exact: true }).first(), page.locator(".home-actions a").last()]) {
    await expect(target).toBeInViewport({ ratio: 1 });
  }
});

test("a contact topic on the home page opens the form on that topic", async ({ page }) => {
  const press = TOPICS.find(({ id }) => id === "press");
  await page.goto("/");
  await page.locator(".home-topics").getByRole("link", { name: press?.label }).click();
  await expect(page).toHaveURL(/\/contact\?topic=press$/);
  await expect(page.getByRole("button", { name: press?.label, exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#c-message")).toHaveValue(press?.template ?? "");
});

test("the More menu opens, closes with Escape or a press outside, and navigates", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "phones have one panel with every page");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const more = page.getByRole("button", { name: "More" });
  const status = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Status" });
  await expect(status).toBeHidden();
  await more.press("Enter");
  await expect(status).toBeVisible();
  expect(await violationsOf(page)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(status).toBeHidden();
  await expect(more).toBeFocused();

  await more.click();
  await page.mouse.click(8, 500);
  await expect(status).toBeHidden();

  await more.click();
  await status.click();
  await expect(page).toHaveURL(/\/status$/);
  await expect(more).toHaveAttribute("aria-expanded", "false");
});

test("Products closes the phone menu although only the hash changes", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "wide screens have no panel to close");
  await page.goto("/");
  await page.locator(".dl-nav-toggle").click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Products" }).click();
  await expect(page.locator(".dl-nav-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("heading", { name: "What the lab has built" })).toBeInViewport();
});
