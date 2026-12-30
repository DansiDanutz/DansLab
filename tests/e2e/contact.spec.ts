import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "../../src/lib/contact";
import { expect, test, violationsOf } from "./fixtures";

const NOTE = "Can you build us a shop? 100% serious & ready.";

test("what the visitor types ends up in the email, Gmail and WhatsApp links", async ({ page }) => {
  await page.goto("/contact?topic=partnership");
  await page.getByLabel("Your name").fill("Ana Pop");
  await page.getByLabel(/^Company/).fill("Pop & Co");
  await page.getByLabel("Message", { exact: true }).fill(NOTE);

  const linkOf = async (name: string) => new URL((await page.getByRole("link", { name }).getAttribute("href")) ?? "");
  const mail = await linkOf("Open in my email app");
  expect(mail.protocol + mail.pathname).toBe(`mailto:${CONTACT_EMAIL}`);
  expect(mail.searchParams.get("subject")).toBe("DansLab · Partnership inquiry · Pop & Co");
  const gmail = await linkOf("Write it in Gmail");
  expect(gmail.searchParams.get("to")).toBe(CONTACT_EMAIL);
  const whatsapp = await linkOf("Open in WhatsApp");
  expect(whatsapp.pathname).toBe(`/${WHATSAPP_NUMBER}`);
  for (const text of [mail.searchParams.get("body"), gmail.searchParams.get("body"), whatsapp.searchParams.get("text")]) {
    expect(text).toContain(NOTE);
    expect(text).toContain("Name: Ana Pop");
  }
});

test("changing the topic keeps a message the visitor already wrote", async ({ page }) => {
  await page.goto("/contact");
  const message = page.getByLabel("Message", { exact: true });
  await message.fill(NOTE);
  await page.getByRole("button", { name: "Press", exact: true }).click();
  await expect(message).toHaveValue(NOTE);
  await page.getByRole("button", { name: /^Replace with the/ }).click();
  await expect(message).toHaveValue(/Outlet:/);
});

test("what is typed before the scripts load is kept", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/_next/static/chunks/**", async (route) => { await held; await route.continue(); });
  await page.goto("/contact?topic=press", { waitUntil: "commit" });
  await page.getByLabel("Your name").fill("Ana Pop");
  await page.getByLabel("Message", { exact: true }).fill(NOTE);
  release();
  await expect(page.getByRole("button", { name: "Press", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Your name")).toHaveValue("Ana Pop");
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(NOTE);
});

test("the message can be copied when no email app opens", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact");
  await page.getByLabel("Message", { exact: true }).fill(NOTE);
  await page.getByRole("button", { name: "copy the message" }).click();
  await expect(page.getByRole("status")).toContainText(CONTACT_EMAIL);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(NOTE);
  expect(await violationsOf(page)).toEqual([]);
});

test("a browser that refuses to copy says so and selects the message", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } });
  });
  await page.goto("/contact");
  await page.getByRole("button", { name: "copy the message" }).click();
  await expect(page.getByRole("status")).toContainText("copy it by hand");
  await expect(page.locator("#c-message")).toBeFocused();
});
