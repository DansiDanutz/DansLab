import { test as base, expect } from "@playwright/test";

// 1x1 transparent GIF, served instead of every remote image so the checks do not depend on YouTube.
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

/** A page that cannot reach other sites and fails the test on any console or script error. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      await page.route(
        (url) => url.origin !== baseURL,
        (route) => {
          if (route.request().resourceType() === "image") return route.fulfill({ contentType: "image/gif", body: PIXEL });
          return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" });
        },
      );
      await use(problems);
      expect(problems, "console and script errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
