// The RSS feed at /feed.xml: one entry per finished day of merged pull requests, and one per
// Dan's Lab film. Pull requests come from the ship log, which only holds public repositories.
import { filmPath } from "./films";
import { type ShipItem, type ShipLogResult, dayKey, formatShipDay, groupByDay, repoCounts, shortRepo } from "./shiplog";
import { FEED_PATH, SITE_NAME, SITE_URL } from "./site";
import { youtubeUrl, type Video } from "./videos";

export type FeedEntry = Readonly<{ id: string; title: string; link: string; date: string; html: string }>;

const MAX_FILMS = 20;
const MAX_TITLES_PER_DAY = 40;

// Control characters are not allowed in XML at all, not even escaped.
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g;
export function escapeXml(text: string): string {
  return text.replace(CONTROL_CHARS, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

function dayEntry(date: string, items: readonly ShipItem[]): FeedEntry {
  const repos = repoCounts(items);
  const busiest = repos.slice(0, 3).map(({ repo }) => shortRepo(repo)).join(", ");
  const shown = items.slice(0, MAX_TITLES_PER_DAY);
  const rest = items.length - shown.length;
  const list = shown.map((item) => `<li><a href="${escapeXml(item.url)}">${escapeXml(shortRepo(item.repo))} #${item.number}</a>: ${escapeXml(item.title)}</li>`).join("");
  return {
    id: `danslab-shipped-${date}`,
    title: `${formatShipDay(date)}: ${plural(items.length, "pull request")} merged in ${busiest}${repos.length > 3 ? " and more" : ""}`,
    link: `${SITE_URL}/shipped`,
    // The end of that day, when its list was complete.
    date: `${date}T23:59:59Z`,
    html: `<ul>${list}</ul>${rest > 0 ? `<p>And ${rest} more.</p>` : ""}`,
  };
}

/** Finished days only: today's list still grows, and readers do not fetch an entry twice. */
export function shippedEntries(log: ShipLogResult, now: Date): readonly FeedEntry[] {
  if (log.status !== "ok") return [];
  const days = groupByDay(log.items).filter(({ date }) => date < dayKey(now));
  // A truncated log lacks its least recently updated items, so any count could be too low.
  return log.truncated ? [] : days.map(({ date, items }) => dayEntry(date, items));
}

export function filmEntries(videos: readonly Video[]): readonly FeedEntry[] {
  return videos.slice(0, MAX_FILMS).map((video) => ({
    id: youtubeUrl(video.id),
    title: `New film: ${video.title}`,
    link: `${SITE_URL}${filmPath(video.id)}`,
    date: video.published,
    html: `<p>${escapeXml(video.summary || video.title)}</p>`,
  }));
}

export function rssXml(entries: readonly FeedEntry[]): string {
  const sorted = [...entries].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const items = sorted.map((entry) =>
    [
      "<item>",
      `<title>${escapeXml(entry.title)}</title>`,
      `<link>${escapeXml(entry.link)}</link>`,
      `<guid isPermaLink="${entry.id === entry.link}">${escapeXml(entry.id)}</guid>`,
      `<pubDate>${new Date(entry.date).toUTCString()}</pubDate>`,
      `<description>${escapeXml(entry.html)}</description>`,
      "</item>",
    ].join(""),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    `<title>${SITE_NAME}: what ships</title>`,
    `<link>${SITE_URL}/shipped</link>`,
    `<atom:link href="${SITE_URL}${FEED_PATH}" rel="self" type="application/rss+xml"/>`,
    "<description>What Dan's Lab merged each day across its public repositories, and every new film.</description>",
    "<language>en</language>",
    ...items,
    "</channel></rss>",
  ].join("\n");
}
