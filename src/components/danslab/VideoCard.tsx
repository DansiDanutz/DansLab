import { CopySkoolPost } from "@/components/danslab/CopySkoolPost";
import { SKOOL_URL, formatDate, skoolPost, youtubeUrl, type Video } from "@/lib/videos";

export function VideoCard({ video, latest = false }: { video: Video; latest?: boolean }) {
  return (
    <article className={latest ? "video-card video-card-latest" : "video-card"}>
      <div className="video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}`}
          title={video.title}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
        {latest ? <span className="video-badge">Latest</span> : null}
      </div>
      <div className="video-info">
        <p className="video-meta">
          <time dateTime={video.published}>{formatDate(video.published)}</time>
          {video.length ? <span> · {video.length}</span> : null}
        </p>
        <h2>{video.title}</h2>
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
