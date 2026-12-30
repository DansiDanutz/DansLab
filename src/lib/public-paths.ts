// Every address search engines should know. Pages made from data are added here, next to the
// menu pages, so a new film is listed without anyone remembering to.
import { filmPath } from "./films";
import { PUBLIC_PAGES } from "./site-nav";
import { VIDEOS } from "./videos";

export const PUBLIC_PATHS: readonly string[] = [
  ...PUBLIC_PAGES.map((page) => page.href),
  ...VIDEOS.map((video) => filmPath(video.id)),
];
