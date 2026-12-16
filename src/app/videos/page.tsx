import { SectionLabel } from "@/components/danslab/atoms";
import { VideoCard } from "@/components/danslab/VideoCard";
import { SKOOL_URL, VIDEOS, YOUTUBE_CHANNEL_URL, mergeVideos } from "@/lib/videos";
import { fetchChannelVideos } from "@/lib/youtube-feed";
import { pageMetadata } from "@/lib/page-metadata";
import "@/styles/spotlight.css";

// Rebuilt at most once an hour, so a new upload appears without a deploy.
export const revalidate = 3600;

export const metadata = pageMetadata({
  path: "/videos",
  title: "Videos",
  description: "Every Dan's Lab video in one place, newest first, with a summary and links to watch and discuss on Skool.",
});

export default async function VideosPage() {
  const videos = mergeVideos(VIDEOS, await fetchChannelVideos());
  return (
    <div className="videos-page">
      <header className="contact-hero">
        <SectionLabel n={7} title="VIDEOS // DAN'S LAB" />
        <h1>
          Every <em>episode</em>, newest first.
        </h1>
        <p>
          {videos.length} films on how the lab was built. Watch them here or on{" "}
          <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">YouTube</a>, and talk about them
          in <a href={SKOOL_URL} target="_blank" rel="noopener noreferrer">AiForAll on Skool</a>, our free community.
        </p>
      </header>
      <div className="videos-grid">
        {videos.map((video, index) => (
          <VideoCard key={video.id} video={video} latest={index === 0} />
        ))}
      </div>
    </div>
  );
}
