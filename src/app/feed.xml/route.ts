import { filmEntries, rssXml, shippedEntries } from "@/lib/ship-feed";
import { fetchShipLog } from "@/lib/shiplog";
import { VIDEOS, mergeVideos } from "@/lib/videos";
import { fetchChannelVideos } from "@/lib/youtube-feed";

// GitHub and YouTube are read once an hour. If GitHub cannot be read, the films are still listed.
export const revalidate = 300;

export async function GET() {
  const [log, uploads] = await Promise.all([fetchShipLog(), fetchChannelVideos()]);
  const xml = rssXml([...shippedEntries(log, new Date()), ...filmEntries(mergeVideos(VIDEOS, uploads))]);
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
