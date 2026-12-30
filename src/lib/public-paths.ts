// Every address search engines should know. Pages made from data are added here, next to the
// menu pages, so a new product or film is listed without anyone remembering to.
import { filmPath } from "./films";
import { PRODUCT_PAGES, productHref } from "./product-pages";
import { PUBLIC_PAGES } from "./site-nav";
import { VIDEOS } from "./videos";

export const PUBLIC_PATHS: readonly string[] = [
  ...PUBLIC_PAGES.map((page) => page.href),
  ...PRODUCT_PAGES.map((page) => productHref(page.id)),
  ...VIDEOS.map((video) => filmPath(video.id)),
];
