import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";
import { PUBLIC_PAGES } from "@/lib/site-nav";

// URLs only: a build-time lastModified would claim every page changed on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((page) => ({ url: `${SITE_URL}${page.href}` }));
}
