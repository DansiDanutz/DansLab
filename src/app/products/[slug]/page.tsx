import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EpisodePlayer } from "@/components/danslab/EpisodePlayer";
import { JsonLd } from "@/components/danslab/JsonLd";
import { LiveState } from "@/components/products/LiveState";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductCover } from "@/components/products/ProductCover";
import { ShotFigure, productColor } from "@/components/products/ProductVisual";
import { pageMetadata } from "@/lib/page-metadata";
import { FACTS_CHECKED_ON, PRODUCT_PAGES, productById, productWithPage, type ProductLink } from "@/lib/product-pages";
import { getStatusReport } from "@/lib/status";
import { productJsonLd } from "@/lib/structured-data";
import { VIDEOS, formatDate } from "@/lib/videos";
import "@/styles/spotlight.css";
import "@/styles/products.css";

// Same as /status, so the live state here is never older than the one there.
export const revalidate = 300;
export const dynamicParams = false;

const HERO_SIZES = "(max-width: 1100px) 92vw, 700px";
const SHOT_SIZES = "(max-width: 800px) 92vw, 630px";

type Props = Readonly<{ params: Promise<{ slug: string }> }>;

export function generateStaticParams(): { slug: string }[] {
  return PRODUCT_PAGES.map((page) => ({ slug: page.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = productWithPage(slug);
  if (!entry) return {};
  return pageMetadata({ path: `/products/${slug}`, title: entry.page.title, description: entry.page.summary });
}

function OutLink({ link, className }: { link: ProductLink; className: string }) {
  const external = link.href.startsWith("http");
  return (
    <a className={className} href={link.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer noopener" : undefined}>
      {link.label}{external && <span aria-hidden="true"> ↗</span>}
    </a>
  );
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const entry = productWithPage(slug);
  if (!entry) notFound();
  const { product, page } = entry;
  const report = await getStatusReport();
  const status = report.products.find((item) => item.id === product.id);
  const video = VIDEOS.find((item) => item.id === page.videoId);
  const [heroShot, ...moreShots] = page.shots;

  return (
    <article className="pp" style={productColor(product)}>
      <JsonLd data={productJsonLd(product, `/products/${slug}`, page.summary, page.shots)} />
      <nav className="pp-crumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link href="/products">Products</Link></li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <header className="pp-hero">
        <div className="pp-hero-text">
          <h1><span className="pp-name">{product.name}</span> {page.tagline}</h1>
          <p className="pp-lede">{page.summary}</p>
          <div className="pp-actions">
            {page.cta && <OutLink className="dl-btn-primary" link={{ label: page.cta, href: product.href }} />}
            <span className="pp-stage">{page.stage}</span>
            <LiveState status={status} />
          </div>
        </div>
        <div className="pp-hero-visual">
          {heroShot ? <ShotFigure shot={heroShot} sizes={HERO_SIZES} priority /> : <ProductCover id={product.id} color={product.color} />}
        </div>
      </header>

      <dl className="pp-facts">
        {page.facts.map((fact) => (
          <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
        ))}
      </dl>

      <section className="pp-section">
        <h2 className="dl-h2">How it works</h2>
        <ol className="pp-steps">
          {page.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
        </ol>
      </section>

      {video && (
        <section className="pp-section">
          <h2 className="dl-h2">See it in use</h2>
          <div className="pp-film">
            <EpisodePlayer id={video.id} title={video.title} />
            <p>{video.title}{video.length && ` (${video.length})`}. Published {formatDate(video.published)}.</p>
          </div>
        </section>
      )}

      {moreShots.length > 0 && (
        <section className="pp-section">
          <h2 className="dl-h2">A look inside</h2>
          <div className="pp-shots">
            {moreShots.map((shot) => <ShotFigure key={shot.src} shot={shot} sizes={SHOT_SIZES} />)}
          </div>
        </section>
      )}

      <section className="pp-section pp-split">
        <h2 className="dl-h2">Who it is for</h2>
        <dl className="pp-list">
          {page.audience.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}
        </dl>
      </section>

      <section className="pp-section pp-split">
        <h2 className="dl-h2">Worth knowing</h2>
        <dl className="pp-list">
          {page.features.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}
        </dl>
      </section>

      <section className="pp-section pp-split">
        <h2 className="dl-h2">Limits today</h2>
        <div>
          <ul className="pp-limits">{page.limits.map((limit) => <li key={limit}>{limit}</li>)}</ul>
          {page.links.length > 0 && (
            <ul className="pp-links">
              {page.links.map((link) => <li key={link.href}><OutLink className="pp-link" link={link} /></li>)}
            </ul>
          )}
          <p className="pp-checked">
            Checked against the product&apos;s own pages on <time dateTime={FACTS_CHECKED_ON}>{formatDate(FACTS_CHECKED_ON)}</time>. Prices and features can change, so the product itself has the final word.
          </p>
        </div>
      </section>

      <section className="pp-section">
        <h2 className="dl-h2">Next to it in the lab</h2>
        <ul className="pp-cards pp-cards-related">
          {page.related.map((id) => {
            const related = productById(id);
            return related && <li key={id}><ProductCard product={related} /></li>;
          })}
        </ul>
      </section>
    </article>
  );
}
