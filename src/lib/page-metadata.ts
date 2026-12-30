import type { Metadata } from "next";

import { shareImage } from "./share-cards";
import { FEED_PATH, SITE_NAME } from "./site";

// Lets browsers and feed readers find the feed from any page.
const FEED_TYPES = { "application/rss+xml": [{ url: FEED_PATH, title: `${SITE_NAME}: what ships` }] };

/** Canonical address and feed link. Next replaces `alternates` as a whole, so they go together. */
export const pageAlternates = (path: string) => ({ canonical: path, types: FEED_TYPES });

type PageMetadataInput = Readonly<{
  path: string;
  title: string; // the layout appends "| DansLab"
  description: string;
  locale?: string;
  // Wording for link previews, when it should differ from the page's own.
  social?: Readonly<{ title: string; description: string }>;
}>;

/** Metadata for one page: its own canonical URL and a link preview that names the page. */
export function pageMetadata({ path, title, description, locale = "en_US", social }: PageMetadataInput): Metadata {
  // Next replaces openGraph and twitter as a whole when a page sets them, so each page carries
  // its own share image. It is picked by path in share-cards.ts.
  const image = shareImage(path);
  const preview = social ?? { title: `${title} | ${SITE_NAME}`, description };
  return {
    title,
    description,
    alternates: pageAlternates(path),
    openGraph: { ...preview, url: path, siteName: SITE_NAME, locale, type: "website", images: [image] },
    twitter: { ...preview, card: "summary_large_image", creator: "@dansemenescu", images: [{ url: image.url, alt: image.alt }] },
  };
}
