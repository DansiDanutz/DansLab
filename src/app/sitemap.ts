import type { MetadataRoute } from "next";

import { PUBLIC_PATHS } from "@/lib/public-paths";
import { SITE_URL } from "@/lib/site";

// URLs only: a build-time lastModified would claim every page changed on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
