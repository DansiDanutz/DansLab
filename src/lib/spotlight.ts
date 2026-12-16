import { formatDate, newestFirst, type Video } from "./videos";

// Pure helpers behind the home page "Latest episode" spotlight.

export const NEXT_UP_COUNT = 3;
const TITLE_KICKER_SEPARATOR = " | ";

export type ThumbnailQuality = "maxresdefault" | "sddefault" | "hqdefault" | "mqdefault";

export function latestVideo(videos: readonly Video[]): Video | undefined {
  return newestFirst(videos)[0];
}

// The episodes after the newest one, newest first.
export function nextUp(videos: readonly Video[], count: number = NEXT_UP_COUNT): Video[] {
  return newestFirst(videos).slice(1, 1 + Math.max(0, count));
}

export function thumbnailUrl(id: string, quality: ThumbnailQuality): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${quality}.jpg`;
}

export function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

// "Latest episode · 2 Dec 2026 · 8:38"
export function episodeMeta(video: Video, label = "Latest episode"): string {
  return [label, formatDate(video.published), video.length].filter(Boolean).join(" · ");
}

// "David: The Boy Who Lied to Santa | Animated AI Short Film" → headline + kicker.
export function splitTitle(title: string): { headline: string; kicker?: string } {
  const at = title.lastIndexOf(TITLE_KICKER_SEPARATOR);
  if (at <= 0) return { headline: title };
  const headline = title.slice(0, at).trim();
  const kicker = title.slice(at + TITLE_KICKER_SEPARATOR.length).trim();
  return kicker ? { headline, kicker } : { headline };
}
