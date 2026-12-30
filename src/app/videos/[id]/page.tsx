import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CopySkoolPost } from "@/components/danslab/CopySkoolPost";
import { EpisodePlayer } from "@/components/danslab/EpisodePlayer";
import { JsonLd } from "@/components/danslab/JsonLd";
import { VideoCard } from "@/components/danslab/VideoCard";
import { COST_AUDIT_FILM_ID, COST_AUDIT_PATH } from "@/lib/cost-audit";
import { filmHead, filmPath, findFilm, moreFilms, productsIn } from "@/lib/films";
import { pageMetadata } from "@/lib/page-metadata";
import { productHref } from "@/lib/product-pages";
import { splitTitle } from "@/lib/spotlight";
import { filmJsonLd } from "@/lib/structured-data";
import { SKOOL_URL, VIDEOS, formatDate, skoolPost, youtubeUrl } from "@/lib/videos";
import "@/styles/spotlight.css";

// The hand-written films are built ahead. A newer upload gets its page on the first visit.
export const revalidate = 3600;

export function generateStaticParams() {
  return VIDEOS.map(({ id }) => ({ id }));
}

type Props = Readonly<{ params: Promise<{ id: string }> }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = await findFilm((await params).id);
  if (!film) notFound();
  return pageMetadata({ path: filmPath(film.id), ...filmHead(film) });
}

export default async function FilmPage({ params }: Props) {
  const film = await findFilm((await params).id);
  if (!film) notFound();
  const { headline, kicker } = splitTitle(film.title);
  const products = productsIn(film);

  return (
    <div className="videos-page film-page">
      <JsonLd data={filmJsonLd(film, filmPath(film.id))} />
      <nav className="video-meta" aria-label="Breadcrumb">
        <Link href="/videos">All films</Link>
      </nav>
      <h1>{headline}</h1>
      <p className="video-meta">
        <time dateTime={film.published}>{formatDate(film.published)}</time>
        {film.length ? <span> · {film.length}</span> : null}
        {kicker ? <span> · {kicker}</span> : null}
      </p>
      <EpisodePlayer id={film.id} title={film.title} priority />
      {film.summary ? <p className="film-summary">{film.summary}</p> : null}
      <div className="video-links">
        {film.id === COST_AUDIT_FILM_ID ? <Link className="video-link" href={COST_AUDIT_PATH}>Read the figures</Link> : null}
        <a className="video-link" href={youtubeUrl(film.id)} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
        <a className="video-link" href={SKOOL_URL} target="_blank" rel="noopener noreferrer">Discuss on Skool</a>
        <CopySkoolPost text={skoolPost(film)} />
      </div>
      {products.length > 0 ? (
        <section aria-labelledby="film-products">
          <h2 id="film-products">In this film</h2>
          <ul className="film-products">
            {products.map((product) => (
              <li key={product.id}>
                <a href={productHref(product.id)}>{product.name}</a>
                <span>{product.desc}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section aria-labelledby="film-more">
        <h2 id="film-more">More films</h2>
        <div className="videos-grid">
          {moreFilms(film).map((video) => <VideoCard key={video.id} video={video} heading="h3" />)}
        </div>
      </section>
    </div>
  );
}
