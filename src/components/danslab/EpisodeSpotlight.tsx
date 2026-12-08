import Link from "next/link";
import { SectionLabel } from "@/components/danslab/atoms";
import { EpisodePlayer } from "@/components/danslab/EpisodePlayer";
import { episodeMeta, latestVideo, nextUp, splitTitle, thumbnailUrl } from "@/lib/spotlight";
import { SKOOL_URL, formatDate, youtubeUrl, type Video } from "@/lib/videos";

export const SPOTLIGHT_SECTION_NUMBER = 4;
const SPOTLIGHT_SECTION_TITLE = "NOW SHOWING // DAN'S LAB";

type SpotlightProps = { videos: readonly Video[]; n?: number };

// Presentational spotlight: the newest episode as a cinematic feature plus the next few.
// The data fetch lives in LatestEpisode so this stays pure and testable.
export function EpisodeSpotlight({ videos, n = SPOTLIGHT_SECTION_NUMBER }: SpotlightProps) {
  const latest = latestVideo(videos);
  if (!latest) return null;
  const { headline, kicker } = splitTitle(latest.title);
  const upcoming = nextUp(videos);

  return (
    <section className="spot" aria-labelledby="spot-title">
      <SectionLabel n={n} title={SPOTLIGHT_SECTION_TITLE} />
      <div className="spot-stage">
        <div className="spot-screen">
          <EpisodePlayer id={latest.id} title={latest.title} />
        </div>
        <div className="spot-copy">
          <p className="spot-meta">
            <span className="spot-rec" aria-hidden="true" />
            {episodeMeta(latest)}
          </p>
          <h2 id="spot-title" className="spot-title">
            {headline}
            {kicker ? <em className="spot-kicker">{kicker}</em> : null}
          </h2>
          {latest.summary ? <p className="spot-summary">{latest.summary}</p> : null}
          <div className="spot-actions">
            <a className="dl-btn-primary" href={youtubeUrl(latest.id)} target="_blank" rel="noopener noreferrer">
              Watch now <span className="dl-btn-arrow" aria-hidden="true">→</span>
            </a>
            <Link className="dl-btn-ghost" href="/videos">
              All {videos.length} episodes →
            </Link>
            <a className="dl-btn-link spot-skool-link" href={SKOOL_URL} target="_blank" rel="noopener noreferrer">
              <span className="dl-link-dot" aria-hidden="true" /> Discuss on Skool
            </a>
          </div>
        </div>
      </div>
      {upcoming.length > 0 ? <NextUp videos={upcoming} /> : null}
    </section>
  );
}

function NextUp({ videos }: { videos: readonly Video[] }) {
  return (
    <div className="spot-next">
      <p className="spot-next-label">Previously on Dan&apos;s Lab</p>
      <ul className="spot-next-row">
        {videos.map((video) => (
          <li key={video.id}>
            <a className="spot-card" href={youtubeUrl(video.id)} target="_blank" rel="noopener noreferrer">
              <span className="spot-card-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail */}
                <img src={thumbnailUrl(video.id, "mqdefault")} alt="" loading="lazy" decoding="async" />
                {video.length ? <span className="spot-card-len">{video.length}</span> : null}
              </span>
              <span className="spot-card-body">
                <span className="spot-card-date">{formatDate(video.published)}</span>
                <span className="spot-card-title">{video.title}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
