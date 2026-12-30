// The plain-text summary at /llms.txt (format: https://llmstxt.org), for AI assistants that look
// for one. It is built from the same public data as the pages, so it cannot say more than they do.
import { AGENTS, PRODUCTS } from "./danslab-data";
import { filmPath } from "./films";
import { productHref, productWithPage } from "./product-pages";
import { liveHref } from "./public-paths";
import { PAGE_CARDS } from "./share-cards";
import { FEED_PATH, SITE_NAME, SITE_URL } from "./site";
import { PUBLIC_PAGES } from "./site-nav";
import { VIDEOS } from "./videos";

const absolute = (href: string) => new URL(href, SITE_URL).href;
const entry = (name: string, href: string, note?: string) => `- [${name}](${absolute(href)})${note ? `: ${note}` : ""}`;

export function llmsText(): string {
  const pages = PUBLIC_PAGES.map(({ label, href }) => {
    const card = PAGE_CARDS[href];
    return entry(label, href, card && `${card.title} ${card.accentTitle} ${card.line}`);
  });
  const products = PRODUCTS.map((product) => {
    const { id, name, href, desc } = product;
    const page = productWithPage(id)?.page;
    if (!page) return entry(name, href, `${desc}.`);
    const live = liveHref(product);
    return entry(name, productHref(id), live ? `${page.summary} Live at ${absolute(live)}` : page.summary);
  });
  const films = VIDEOS.map((video) => entry(video.title, filmPath(video.id), video.summary));
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} (Dan's Lab) is Dan Semenescu's AI lab in Cluj-Napoca, Romania. One human sets the direction and approves the work; ${AGENTS.length} AI agents build and run ${PRODUCTS.length} live products and channels.`,
    "",
    "Product facts change often. The status page says whether a product is up right now, and the ship log lists what was merged in the last 7 days.",
    "",
    "## Products",
    "",
    ...products,
    "",
    "## Pages",
    "",
    ...pages,
    entry("RSS feed", FEED_PATH, "What was merged each day, and every new film"),
    "",
    "## Films",
    "",
    ...films,
    "",
  ].join("\n");
}
