import { expect, test } from "./fixtures";

// The login and the data are made up in playwright.config.ts.
test.describe("with the right login", () => {
  test.use({ httpCredentials: { username: "tester", password: "made-up-password" } });

  test("the audit page opens and is never stored or indexed", async ({ page }) => {
    const response = await page.goto("/audit");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.getByText("Sample project")).toBeVisible();
  });
});

const refused: readonly (readonly [string, Record<string, string>])[] = [
  ["no login", {}],
  ["a wrong password", { authorization: `Basic ${btoa("tester:wrong")}` }],
  // Next.js once let a request with this header skip the middleware (CVE-2025-29927).
  ["the header that used to skip the middleware", { "x-middleware-subrequest": Array(5).fill("src/middleware").join(":") }],
];

for (const [name, headers] of refused) {
  test(`the audit page refuses ${name}`, async ({ request }) => {
    for (const path of ["/audit", "/audit/", "/audit?_rsc=1", "/%61udit"]) {
      const response = await request.get(path, { headers });
      expect(await response.text(), path).not.toContain("Sample project");
      expect([401, 404], path).toContain(response.status());
    }
  });
}
