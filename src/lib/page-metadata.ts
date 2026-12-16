import type { Metadata } from "next";

import { SITE_NAME, SITE_TITLE } from "./site";

// Next replaces openGraph and twitter as a whole when a page sets them, so each page has to
// carry the share image itself. Served by src/app/opengraph-image.tsx.
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_TITLE } as const;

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
  const preview = social ?? { title: `${title} | ${SITE_NAME}`, description };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...preview, url: path, siteName: SITE_NAME, locale, type: "website", images: [SHARE_IMAGE] },
    twitter: { ...preview, card: "summary_large_image", creator: "@dansemenescu", images: [SHARE_IMAGE.url] },
  };
}
