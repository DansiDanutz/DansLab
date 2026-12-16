import { feedTimeout } from "./feed-timeout";
import { YOUTUBE_CHANNEL_ID, type Video } from "./videos";

const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
const FEED_REFRESH_SECONDS = 3600;
const RETRY_DELAY_MS = 600;
const SUMMARY_MAX_CHARS = 240;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code: string) => {
    if (code[0] !== "#") return ENTITIES[code] ?? match;
    const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : match;
  });
}

function tag(xml: string, name: string): string | undefined {
  const found = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return found ? decode(found[1]).trim() : undefined;
}

// The first real paragraph of a description, without "Previous video" lines, cut at a sentence.
export function summarize(description: string): string {
  const paragraph =
    description
      .split(/\n\s*\n/)
      .map((part) => part.replace(/\s+/g, " ").trim())
      .find((part) => part && !/^(▶|https?:\/\/)/.test(part)) ?? "";
  if (paragraph.length <= SUMMARY_MAX_CHARS) return paragraph;
  const cut = paragraph.slice(0, SUMMARY_MAX_CHARS);
  const lastStop = cut.lastIndexOf(". ");
  return lastStop > 80 ? cut.slice(0, lastStop + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

export function parseFeed(xml: string): Video[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry]) => {
    const id = tag(entry, "yt:videoId");
    const title = tag(entry, "title");
    const published = tag(entry, "published");
    if (!id || !title || !published || Number.isNaN(Date.parse(published))) return [];
    return [{ id, title, published, summary: summarize(tag(entry, "media:description") ?? "") }];
  });
}

type FeedFetcher = (url: string, init?: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;
type FeedOptions = Readonly<{ fetchImpl?: FeedFetcher; retryDelayMs?: number }>;

// YouTube answers 5xx for a moment now and then; one more try usually succeeds.
async function readFeed(fetchImpl: FeedFetcher, retryDelayMs: number): Promise<Response> {
  const request = () => fetchImpl(FEED_URL, { next: { revalidate: FEED_REFRESH_SECONDS }, signal: feedTimeout() });
  const response = await request();
  if (response.status < 500) return response;
  await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
  return request();
}

// The newest uploads from the channel. If YouTube cannot be reached the page still shows
// the hand-written list, so a feed failure is logged and returns nothing.
export async function fetchChannelVideos({ fetchImpl = fetch, retryDelayMs = RETRY_DELAY_MS }: FeedOptions = {}): Promise<Video[]> {
  try {
    const response = await readFeed(fetchImpl, retryDelayMs);
    if (!response.ok) {
      console.error(`YouTube feed returned ${response.status}`);
      return [];
    }
    return parseFeed(await response.text());
  } catch (error) {
    console.error("YouTube feed could not be read", error);
    return [];
  }
}
