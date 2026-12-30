import Link from "next/link";

import { CopySkoolPost } from "@/components/danslab/CopySkoolPost";
import { EpisodePlayer } from "@/components/danslab/EpisodePlayer";
import { filmPath } from "@/lib/films";
import { SKOOL_URL, formatDate, skoolPost, youtubeUrl, type Video } from "@/lib/videos";

type VideoCardProps = Readonly<{ video: Video; latest?: boolean; heading?: "h2" | "h3" }>;

export function VideoCard({ video, latest = false, heading: Heading = "h2" }: VideoCardProps) {
  return (
    <article className={latest ? "video-card video-card-latest" : "video-card"}>
      <div className="video-frame">
        <EpisodePlayer id={video.id} title={video.title} size={latest ? "feature" : "card"} priority={latest} />
        {latest ? <span className="video-badge">Latest</span> : null}
      </div>
      <div className="video-info">
        <p className="video-meta">
          <time dateTime={video.published}>{formatDate(video.published)}</time>
          {video.length ? <span> · {video.length}</span> : null}
        </p>
        <Heading><Link href={filmPath(video.id)}>{video.title}</Link></Heading>
        {video.summary ? <p className="video-summary">{video.summary}</p> : null}
        <div className="video-links">
          <a className="video-link" href={youtubeUrl(video.id)} target="_blank" rel="noopener noreferrer">
            Watch on YouTube
          </a>
          <a className="video-link" href={SKOOL_URL} target="_blank" rel="noopener noreferrer">
            Discuss on Skool
          </a>
          <CopySkoolPost text={skoolPost(video)} />
        </div>
      </div>
    </article>
  );
}
