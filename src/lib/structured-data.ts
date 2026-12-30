// schema.org data. It only repeats what the pages already show: no ratings, prices or dates
// that a visitor could not check on the page.
import { AGENTS, PRODUCTS, YOUTUBE_CHANNEL_URL, type Product } from "./danslab-data";
import { filmPath } from "./films";
import type { ProductShot } from "./product-pages";
import { liveHref } from "./public-paths";
import { shareImage } from "./share-cards";
import { SITE_NAME, SITE_TITLE, SITE_URL } from "./site";
import { embedUrl, thumbnailUrl } from "./spotlight";
import { youtubeUrl, type Video } from "./videos";

export type JsonLdObject = Readonly<Record<string, unknown>>;

const CONTEXT = "https://schema.org";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const PERSON_ID = `${SITE_URL}/#dan`;
const absolute = (href: string) => new URL(href, SITE_URL).href;

/** JSON for a <script> element: a "<" in the data must not be able to close it. */
export function jsonLdText(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** On every page: who runs the site. Other blocks point here by @id. */
export function siteJsonLd(): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        alternateName: "Dan's Lab",
        url: SITE_URL,
        logo: `${SITE_URL}/apple-icon.png`,
        description: `${SITE_TITLE.replace(`${SITE_NAME} - `, "")}: ${AGENTS.length} AI agents behind ${PRODUCTS.length} live products and channels.`,
        founder: { "@id": PERSON_ID },
        address: { "@type": "PostalAddress", addressLocality: "Cluj-Napoca", addressCountry: "RO" },
        sameAs: [
          "https://github.com/DansiDanutz",
          "https://x.com/dansemenescu",
          YOUTUBE_CHANNEL_URL,
          "https://www.youtube.com/@DansLab-WorldCup",
          "https://www.skool.com/aiforall-2183",
        ],
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Dan Semenescu",
        url: "https://dansemenescu.vercel.app",
        sameAs: ["https://github.com/DansiDanutz", "https://x.com/dansemenescu"],
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, publisher: { "@id": ORGANIZATION_ID } },
    ],
  };
}

export type Crumb = Readonly<{ name: string; path: string }>;

export function breadcrumbNode(crumbs: readonly Crumb[]): JsonLdObject {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: absolute(path) })),
  };
}

// Products that are something to watch rather than something to run.
const CHANNEL_IDS: ReadonlySet<string> = new Set(["dexty", "youtube", "danslabvideo"]);
const GAME_IDS: ReadonlySet<string> = new Set(["nervixworld", "reality", "preflop", "openplayers", "shikaku"]);

/** For a product's own page at `path`. */
export function productJsonLd(product: Product, path: string, description: string = product.desc, shots: readonly ProductShot[] = []): JsonLdObject {
  const channel = CHANNEL_IDS.has(product.id);
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": channel ? "CreativeWorkSeries" : "SoftwareApplication",
        "@id": `${absolute(path)}#product`,
        name: product.name,
        description,
        url: absolute(liveHref(product) ?? path),
        mainEntityOfPage: absolute(path),
        image: absolute(shareImage(path).url),
        creator: { "@id": ORGANIZATION_ID },
        ...(shots.length > 0 && !channel ? { screenshot: shots.map((shot) => absolute(shot.src)) } : {}),
        ...(GAME_IDS.has(product.id) ? { applicationCategory: "GameApplication" } : {}),
      },
      breadcrumbNode([{ name: SITE_NAME, path: "/" }, { name: "Products", path: "/products" }, { name: product.name, path }]),
    ],
  };
}

// "14:47" → "PT14M47S", "1:02:03" → "PT1H2M3S"
export function isoDuration(length: string | undefined): string | undefined {
  if (!length || !/^\d+(:\d{2}){1,2}$/.test(length)) return undefined;
  const [seconds, minutes, hours = 0] = length.split(":").map(Number).reverse();
  return `PT${hours ? `${hours}H` : ""}${minutes}M${seconds}S`;
}

/** The list at /videos: it only points to each film's own page, which describes the film. */
export function videosJsonLd(videos: readonly Video[]): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "ItemList",
    name: "Dan's Lab films",
    itemListElement: videos.map((video, index) => ({ "@type": "ListItem", position: index + 1, name: video.title, url: absolute(filmPath(video.id)) })),
  };
}

/** A written article that grew out of one of the films. */
export function articleJsonLd({ path, headline, description, filmId }: Readonly<{ path: string; headline: string; description: string; filmId: string }>): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "Article",
        "@id": `${absolute(path)}#article`,
        headline,
        description,
        image: absolute(shareImage(path).url),
        mainEntityOfPage: absolute(path),
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORGANIZATION_ID },
        isBasedOn: { "@id": `${absolute(filmPath(filmId))}#film` },
      },
      breadcrumbNode([{ name: SITE_NAME, path: "/" }, { name: headline, path }]),
    ],
  };
}

export function filmJsonLd(video: Video, path: string): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "VideoObject",
        "@id": `${absolute(path)}#film`,
        name: video.title,
        description: video.summary || video.title,
        thumbnailUrl: thumbnailUrl(video.id, "hqdefault"),
        uploadDate: video.published,
        duration: isoDuration(video.length),
        url: absolute(path),
        embedUrl: embedUrl(video.id),
        sameAs: youtubeUrl(video.id),
        publisher: { "@id": ORGANIZATION_ID },
      },
      breadcrumbNode([{ name: SITE_NAME, path: "/" }, { name: "Videos", path: "/videos" }, { name: video.title, path }]),
    ],
  };
}
