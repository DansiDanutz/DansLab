// What each link preview image says. A page gets its image from its path alone (see
// pageMetadata), so a new page or product needs no image code: a page without an entry here
// falls back to the home card, and products are drawn from their entry in PRODUCTS.
import { AGENTS, PRODUCTS } from "./danslab-data";
import { type PageArt } from "./share-art";
import { filmPath, productsIn } from "./films";
import { SITE_TITLE } from "./site";
import { splitTitle } from "./spotlight";
import { VIDEOS } from "./videos";

export type ShareCard = Readonly<{
  slug: string; // file name in /og, without .png
  kicker: string;
  title: string;
  accentTitle: string; // second line, in italics and in the accent colour
  line: string;
  accent: string;
  art: PageArt | "product";
  productId?: string;
  alt: string;
}>;

type PageCard = Omit<ShareCard, "slug" | "alt">;

const CRIMSON = "#e74c3c";
const DARK_RED = "#c0392b";
// The dark red is too dim for small text.
const readable = (color: string) => (color === DARK_RED ? CRIMSON : color);

export const PAGE_CARDS: Readonly<Record<string, PageCard>> = {
  "/": { kicker: "Human-led. Agent-built.", title: "An AI lab that ships", accentTitle: "while Dan sleeps.", line: `${AGENTS.length} agents, ${PRODUCTS.length} live products and channels, one human in charge.`, accent: CRIMSON, art: "fleet" },
  "/products": { kicker: "Products", title: "Everything the lab", accentTitle: "has put online.", line: `${PRODUCTS.length} apps, games, tools and channels.`, accent: CRIMSON, art: "shelf" },
  "/ecosystem": { kicker: "Architecture map", title: "How the agents", accentTitle: "work together.", line: "Five tiers and four real workflows, traced end to end.", accent: "#38bdf8", art: "tiers" },
  "/lab": { kicker: "The workshop", title: "Seven benches.", accentTitle: "Nine steps to live.", line: "How an idea becomes running code, and who works on it.", accent: "#f97316", art: "benches" },
  "/semeclaw": { kicker: "SemeClaw, open source", title: "Join the meeting", accentTitle: "your agents are having.", line: "Every task becomes a discussion you can interrupt and steer.", accent: CRIMSON, art: "meeting" },
  "/OpenPoker-roadmap": { kicker: "OpenPoker roadmap", title: "OpenPoker,", accentTitle: "built in public.", line: "What shipped, what is in review and what comes next.", accent: CRIMSON, art: "chip" },
  "/GGPokerAdmin": { kicker: "Ghid în română", title: "OpenPlayers,", accentTitle: "explicat pas cu pas.", line: "18 capitole, exemple și exerciții pentru administratori.", accent: CRIMSON, art: "chapters" },
  "/story": { kicker: "The story", title: "A poker player built", accentTitle: "a company of machines.", line: "One human, a workshop above the old town in Cluj-Napoca.", accent: CRIMSON, art: "town" },
  "/history": { kicker: "SemeOS trading tips", title: "Every AI tip,", accentTitle: "graded in public.", line: "Checked against 1-hour Binance candles. Wins and losses both stay.", accent: "#ef4444", art: "candles" },
  "/videos": { kicker: "Dan's Lab on YouTube", title: "The lab,", accentTitle: "told in films.", line: "What was built, what it cost and what broke.", accent: "#ec4899", art: "film" },
  "/ai-agent-costs": { kicker: "Cost audit, July 2026", title: "What eight agents", accentTitle: "really cost.", line: "$1,242 a month, line by line, and what the comparison leaves out.", accent: "#22c55e", art: "bill" },
  "/ai-agents-worth-keeping": { kicker: "The fleet, 2026", title: "76 agents defined.", accentTitle: "Eight running.", line: "What each one did, and what is known about the cuts.", accent: "#d4a017", art: "kept" },
  "/shipped": { kicker: "Ship log", title: "What the lab merged", accentTitle: "this week.", line: "Every public pull request from the last 7 days, straight from GitHub.", accent: "#a78bfa", art: "merges" },
  "/status": { kicker: "Live status", title: "Is it up?", accentTitle: "See for yourself.", line: "Every product, checked every five minutes.", accent: "#22c55e", art: "lights" },
  "/contact": { kicker: "Contact", title: "Talk to Dan,", accentTitle: "directly.", line: "Partnership, press, investment or consulting.", accent: CRIMSON, art: "letter" },
};

const slugOf = (path: string) => (path === "/" ? "home" : path.slice(1).replaceAll("/", "-").toLowerCase());

const pageCards: readonly (readonly [string, ShareCard])[] = Object.entries(PAGE_CARDS).map(([path, card]) => [
  path,
  { ...card, slug: slugOf(path), alt: path === "/" ? SITE_TITLE : `${card.title} ${card.accentTitle}` },
]);

const productCards: readonly (readonly [string, ShareCard])[] = PRODUCTS.map((product) => {
  const path = `/products/${product.id}`;
  return [path, {
    slug: slugOf(path),
    kicker: "Built at DansLab",
    title: product.name,
    accentTitle: "",
    line: `${product.desc}.`,
    accent: readable(product.color),
    art: "product",
    productId: product.id,
    alt: `${product.name}: ${product.desc}`,
  }];
});

const filmCards: readonly (readonly [string, ShareCard])[] = VIDEOS.map((video) => {
  const { headline, kicker } = splitTitle(video.title);
  const [product] = productsIn(video); // a film about a product shows that product
  return [filmPath(video.id), {
    slug: `film-${video.id}`, // ids are case-sensitive, so this one is not lowercased
    kicker: `Dan's Lab film${video.length ? `, ${video.length}` : ""}`,
    title: headline,
    accentTitle: "",
    line: kicker ?? "",
    accent: product ? readable(product.color) : PAGE_CARDS["/videos"].accent,
    art: product ? "product" : "film",
    productId: product?.id,
    alt: video.title,
  }];
});

const CARDS: ReadonlyMap<string, ShareCard> = new Map([...pageCards, ...productCards, ...filmCards]);
const HOME_CARD = CARDS.get("/") as ShareCard;

export const SHARE_CARDS: readonly ShareCard[] = [...CARDS.values()];

export function shareCardFor(path: string): ShareCard {
  // A film too new for the list uses the card of /videos, and so on up to the home page.
  const parent = path.slice(0, path.lastIndexOf("/"));
  return CARDS.get(path) ?? (parent ? shareCardFor(parent) : HOME_CARD);
}

export function shareCardBySlug(slug: string): ShareCard | undefined {
  return SHARE_CARDS.find((card) => card.slug === slug);
}

export function shareImage(path: string) {
  const { slug, alt } = shareCardFor(path);
  return { url: `/og/${slug}.png`, width: 1200, height: 630, alt } as const;
}
