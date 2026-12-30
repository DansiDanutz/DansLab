// Each film's own page at /videos/<YouTube id>. Search engines only show a video from a page
// whose main purpose is that one video, which the full list at /videos is not.
import { PRODUCTS, type Product } from "./danslab-data";
import { splitTitle } from "./spotlight";
import { VIDEOS, mergeVideos, newestFirst, type Video } from "./videos";
import { fetchChannelVideos } from "./youtube-feed";

const MAX_TITLE = 50; // 60 with "| DansLab"
const MAX_DESCRIPTION = 160;
const MORE_FILMS = 3;

export const filmPath = (id: string) => `/videos/${encodeURIComponent(id)}`;

const YOUTUBE_ID = /^[\w-]{11}$/;

/**
 * A film from the hand-written list, or a newer upload that only the channel feed knows.
 * Throws when the feed is empty, which means YouTube did not answer: the film may well exist, so
 * Next keeps the last good page, and a first visit gets "Try again" instead of a stored 404.
 */
export async function findFilm(id: string, readFeed: () => Promise<readonly Video[]> = fetchChannelVideos): Promise<Video | undefined> {
  const known = VIDEOS.find((video) => video.id === id);
  if (known || !YOUTUBE_ID.test(id)) return known;
  const uploads = await readFeed();
  if (uploads.length === 0) throw new Error(`YouTube's feed is unavailable, so film ${id} cannot be looked up`);
  return mergeVideos(VIDEOS, uploads).find((video) => video.id === id);
}

function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "")}…`;
}

export function filmHead(video: Video): Readonly<{ title: string; description: string }> {
  return {
    title: cut(splitTitle(video.title).headline, MAX_TITLE),
    description: cut(video.summary || video.title, MAX_DESCRIPTION),
  };
}

// The names a film uses for a product, where they differ from the name on its card.
const SPOKEN_NAMES: Readonly<Record<string, string>> = { nervix: "Nervix", fakereal: "Fake or Real" };

/** The products a film names in its title or summary. */
export function productsIn(video: Video): readonly Product[] {
  const text = `${video.title} ${video.summary}`;
  return PRODUCTS.filter(({ id, name }) => {
    const spoken = (SPOKEN_NAMES[id] ?? name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|\\W)${spoken}(?!\\w| World| Space)`).test(text);
  });
}

/** The films published around this one, so every film page leads to others. */
export function moreFilms(video: Video, all: readonly Video[] = VIDEOS): readonly Video[] {
  const list = newestFirst(all);
  const at = Math.max(0, list.findIndex(({ id }) => id === video.id));
  const others = list.filter(({ id }) => id !== video.id);
  const start = Math.min(Math.max(0, at - 1), Math.max(0, others.length - MORE_FILMS));
  return others.slice(start, start + MORE_FILMS);
}
