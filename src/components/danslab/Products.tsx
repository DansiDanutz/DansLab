import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductCover } from "@/components/products/ProductCover";
import { productColor } from "@/components/products/ProductVisual";
import { PRODUCTS, type Product } from "@/lib/danslab-data";
import { FEATURED_PRODUCTS, MORE_PRODUCTS } from "@/lib/home-products";
import { productHref, productWithPage } from "@/lib/product-pages";
import { STATE_LABEL, type CheckState } from "@/lib/status";
import { SectionLabel } from "./atoms";

// Live YouTube stats come from YOUTUBE_CHANNEL_URL, the lab's own channel, which hosts the series.
const LIVE_STATS_PRODUCT_ID = "danslabvideo";
const CARD_SIZES = "(max-width: 560px) 92vw, (max-width: 1100px) 46vw, 410px";

type States = Readonly<Record<string, CheckState>>;

function ProductLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const href = productHref(id);
  if (href.startsWith("/")) return <Link className={className} href={href}>{children}</Link>;
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function State({ state }: { state: CheckState | undefined }) {
  if (!state) return null;
  return (
    <span className="home-state">
      <span className={`status-dot status-dot--sm status-dot--${state}`} aria-hidden="true" />
      {STATE_LABEL[state]}
    </span>
  );
}

function FeaturedCard({ product, state }: { product: Product; state: CheckState | undefined }) {
  const page = productWithPage(product.id)?.page;
  const shot = page?.shots[0];
  return (
    <div className="home-product" style={productColor(product)}>
      <ProductLink id={product.id}>
        <div className="home-product-art">
          {shot ? <Image src={shot.src} width={shot.width} height={shot.height} alt="" sizes={CARD_SIZES} /> : <ProductCover id={product.id} color={product.color} />}
        </div>
        <h3>{product.name}</h3>
      </ProductLink>
      <p>{page?.tagline ?? product.desc}</p>
      <div className="home-product-foot">
        <span>{page?.stage ?? product.kpi}</span>
        <State state={state} />
      </div>
    </div>
  );
}

export function Products({ states = {}, youtubeKpi }: { states?: States; youtubeKpi?: string }) {
  return (
    <section className="home-section" id="dl-products" aria-labelledby="products-title">
      <SectionLabel n={2} title={`SHIPPING // ${PRODUCTS.length} LIVE SURFACES`} />
      <div className="home-head">
        <h2 className="dl-h2" id="products-title">What the lab has built</h2>
        <p>
          {PRODUCTS.length} products and channels, all on the open web. Dan signs off on the direction of every one.{" "}
          <Link href="/products">See them all in detail</Link>
        </p>
      </div>
      <div className="home-featured">
        {FEATURED_PRODUCTS.map((product) => <FeaturedCard key={product.id} product={product} state={states[product.id]} />)}
      </div>
      <div className="home-groups">
        {MORE_PRODUCTS.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.products.map(({ id, name, desc }) => (
                <li key={id}>
                  <ProductLink id={id}>{name}</ProductLink>
                  <p>{id === LIVE_STATS_PRODUCT_ID && youtubeKpi ? `${desc}. ${youtubeKpi}` : desc}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
