// Every address search engines should know. Pages made from data are added here, next to the
// menu pages, so a new product or film is listed without anyone remembering to.
import type { Product } from "./danslab-data";
import { filmPath } from "./films";
import { PRODUCT_PAGES, productHref, productWithPage } from "./product-pages";
import { PUBLIC_PAGES } from "./site-nav";
import { VIDEOS } from "./videos";

export const PUBLIC_PATHS: readonly string[] = [
  ...PUBLIC_PAGES.map((page) => page.href),
  ...PRODUCT_PAGES.map((page) => productHref(page.id)),
  ...VIDEOS.map((video) => filmPath(video.id)),
];

/** Where text written for machines sends people: the live product, or null when its page has no button to it. */
export function liveHref(product: Product): string | null {
  return productWithPage(product.id)?.page.cta === null ? null : product.href;
}
