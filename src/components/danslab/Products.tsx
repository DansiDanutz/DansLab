import { PRODUCTS, type Product } from "@/lib/danslab-data";
import { FEATURED_PRODUCTS, PRODUCT_GROUPS } from "@/lib/home-products";
import { STATE_LABEL, type CheckState } from "@/lib/status";
import { SectionLabel, cssVar } from "./atoms";
import { ProductCover } from "./ProductCover";

// Live YouTube stats come from YOUTUBE_CHANNEL_URL, the lab's own channel, which hosts the series.
const LIVE_STATS_PRODUCT_ID = "danslabvideo";

type States = Readonly<Record<string, CheckState>>;

function linkProps({ href }: Product) {
  return href.startsWith("http") ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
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

function FeaturedCard({ p, state }: { p: Product; state: CheckState | undefined }) {
  return (
    <a className="home-product" style={cssVar({ "--p-color": p.color })} {...linkProps(p)}>
      <div className="home-product-art" aria-hidden="true"><ProductCover id={p.id} color={p.color} /></div>
      <h3>{p.name}</h3>
      <p>{p.desc}</p>
      <div className="home-product-foot">
        <span>{p.kpi}</span>
        <State state={state} />
      </div>
    </a>
  );
}

export function Products({ states = {}, youtubeKpi }: { states?: States; youtubeKpi?: string }) {
  return (
    <section className="home-section" id="dl-products" aria-labelledby="products-title">
      <SectionLabel n={2} title={`SHIPPING // ${PRODUCTS.length} LIVE SURFACES`} />
      <div className="home-head">
        <h2 className="dl-h2" id="products-title">What the lab has built</h2>
        <p>{PRODUCTS.length} products and channels, all on the open web. Dan signs off on the direction of every one.</p>
      </div>
      <div className="home-featured">
        {FEATURED_PRODUCTS.map((p) => <FeaturedCard key={p.id} p={p} state={states[p.id]} />)}
      </div>
      <div className="home-groups">
        {PRODUCT_GROUPS.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.products.map((p) => (
                <li key={p.id}>
                  <a {...linkProps(p)}>{p.name}</a>
                  <p>{p.id === LIVE_STATS_PRODUCT_ID && youtubeKpi ? `${p.desc}. ${youtubeKpi}` : p.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
