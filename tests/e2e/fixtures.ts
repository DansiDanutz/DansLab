import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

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

/** What axe finds wrong on the page as it is now, one line per rule. */
export async function violationsOf(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`);
}

const SMALLEST_PARAGRAPH_PX = 12;

/** Visible paragraphs too small to read in comfort. Labels in capitals and the drawn terminal may be smaller. */
export async function tinyParagraphsOf(page: Page): Promise<string[]> {
  return page.evaluate((smallest) => {
    const isTiny = (paragraph: HTMLElement): boolean => {
      const { fontSize, textTransform } = getComputedStyle(paragraph);
      return parseFloat(fontSize) < smallest && textTransform !== "uppercase";
    };
    return [...document.querySelectorAll("p")]
      .filter((p) => p.checkVisibility() && !p.closest(".dl-terminal-box") && isTiny(p))
      .map((p) => `${getComputedStyle(p).fontSize}: ${p.textContent?.trim().slice(0, 60)}`);
  }, SMALLEST_PARAGRAPH_PX);
}

/** Visible text that runs past the right edge and cannot be scrolled to. */
export async function cutOffTextOf(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const edge = document.documentElement.clientWidth + 1;
    const scrolls = (element: Element | null): boolean =>
      element !== null && (/auto|scroll/.test(getComputedStyle(element).overflowX) || scrolls(element.parentElement));
    return [...document.querySelectorAll("h1, h2, h3, p, li, a, button, label, b, span")]
      .filter((element) => element.checkVisibility() && element.textContent?.trim())
      .filter((element) => element.getBoundingClientRect().right > edge && !element.closest("[aria-hidden=true]"))
      .filter((element) => !scrolls(element.parentElement))
      .map((element) => `${element.tagName}: ${element.textContent?.trim().slice(0, 60)}`);
  });
}

export { expect };
