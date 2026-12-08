import "@/styles/spotlight.css";
import { EpisodeSpotlight, SPOTLIGHT_SECTION_NUMBER } from "@/components/danslab/EpisodeSpotlight";
import { VIDEOS, mergeVideos } from "@/lib/videos";
import { fetchChannelVideos } from "@/lib/youtube-feed";

// Home page "Latest episode" spotlight. The feed is revalidated hourly and returns [] on
// failure, so the hand-written list always renders.
export async function LatestEpisode({ n = SPOTLIGHT_SECTION_NUMBER }: { n?: number }) {
  const videos = mergeVideos(VIDEOS, await fetchChannelVideos());
  return <EpisodeSpotlight videos={videos} n={n} />;
}
