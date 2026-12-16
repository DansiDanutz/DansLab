"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { embedUrl, thumbnailUrl } from "@/lib/spotlight";

// YouTube answers a missing size with a 120px-wide grey placeholder, not an error.
const PLACEHOLDER_MAX_WIDTH = 120;

function isPlaceholder(img: HTMLImageElement): boolean {
  return img.naturalWidth > 0 && img.naturalWidth <= PLACEHOLDER_MAX_WIDTH;
}

// "feature" is the one large player on a page; "card" is one of many in a grid.
const POSTERS = {
  feature: { quality: "maxresdefault", loading: undefined },
  card: { quality: "sddefault", loading: "lazy" },
} as const;

// The button that had focus is gone once the player replaces it.
const takeFocus = (frame: HTMLIFrameElement | null) => frame?.focus();

type EpisodePlayerProps = Readonly<{ id: string; title: string; size?: keyof typeof POSTERS }>;

// A poster with a big play button; clicking it swaps in the privacy-enhanced YouTube embed.
export function EpisodePlayer({ id, title, size = "feature" }: EpisodePlayerProps) {
  const { quality, loading } = POSTERS[size];
  const [playing, setPlaying] = useState(false);
  const [poster, setPoster] = useState(() => thumbnailUrl(id, quality));
  const imgRef = useRef<HTMLImageElement>(null);
  const fallback = thumbnailUrl(id, "hqdefault");

  // The poster may finish loading before hydration, so check it once on mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && (isPlaceholder(img) || img.naturalWidth === 0)) setPoster(fallback);
  }, [fallback]);

  function onPosterLoad(event: SyntheticEvent<HTMLImageElement>) {
    if (isPlaceholder(event.currentTarget)) setPoster(fallback);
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
      <button type="button" className="spot-poster" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube poster with a client-side fallback */}
        <img
          ref={imgRef}
          loading={loading}
          src={poster}
          alt={`Poster for ${title}`}
          onLoad={onPosterLoad}
          onError={() => setPoster(fallback)}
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
