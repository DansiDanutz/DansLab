"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { embedUrl, thumbnailUrl } from "@/lib/spotlight";

// YouTube answers a missing size with a 120px-wide grey placeholder, not an error.
const PLACEHOLDER_MAX_WIDTH = 120;

function isPlaceholder(img: HTMLImageElement): boolean {
  return img.naturalWidth > 0 && img.naturalWidth <= PLACEHOLDER_MAX_WIDTH;
}

// "feature" is the one large player on a page, where phones get the smaller file;
// "card" is one of many in a grid.
function posterSources(id: string, size: "feature" | "card") {
  const standard = thumbnailUrl(id, "sddefault");
  if (size === "card") return { src: standard };
  const large = thumbnailUrl(id, "maxresdefault");
  return { src: large, srcSet: `${standard} 640w, ${large} 1280w`, sizes: "(max-width: 1100px) 92vw, 800px" };
}

// The button that had focus is gone once the player replaces it.
const takeFocus = (frame: HTMLIFrameElement | null) => frame?.focus();

type EpisodePlayerProps = Readonly<{
  id: string;
  title: string;
  size?: "feature" | "card";
  priority?: boolean; // the poster is the first thing the visitor sees
}>;

// A poster with a big play button; clicking it swaps in the privacy-enhanced YouTube embed.
export function EpisodePlayer({ id, title, size = "feature", priority = false }: EpisodePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [posterMissing, setPosterMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const poster = posterMissing ? { src: thumbnailUrl(id, "hqdefault") } : posterSources(id, size);

  // The poster may finish loading before hydration, so check it once on mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && (isPlaceholder(img) || img.naturalWidth === 0)) setPosterMissing(true);
  }, []);

  function onPosterLoad(event: SyntheticEvent<HTMLImageElement>) {
    if (isPlaceholder(event.currentTarget)) setPosterMissing(true);
  }

  if (playing) {
    return (
      <div className="spot-frame spot-frame-playing">
        <iframe
          ref={takeFocus}
          src={embedUrl(id)}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="spot-frame">
      <button type="button" className="spot-poster" onClick={() => setPlaying(true)} aria-label={`Play episode: ${title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube poster with a client-side fallback */}
        <img
          ref={imgRef}
          loading={priority ? undefined : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          {...poster}
          alt={`Poster for ${title}`}
          onLoad={onPosterLoad}
          onError={() => setPosterMissing(true)}
          decoding="async"
        />
        <span className="spot-vignette" aria-hidden="true" />
        <span className="spot-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34" focusable="false">
            <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
          </svg>
        </span>
        <span className="spot-poster-tag" aria-hidden="true">
          <span className="spot-rec" /> PLAY EPISODE
        </span>
      </button>
    </div>
  );
}
