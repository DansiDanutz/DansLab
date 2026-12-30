import { SectionLabel } from "@/components/danslab/atoms";
import { ProductCard } from "@/components/products/ProductCard";
import { pageMetadata } from "@/lib/page-metadata";
import { PRODUCT_GROUPS, productById } from "@/lib/product-pages";
import "@/styles/products.css";

export const metadata = pageMetadata({
  path: "/products",
  title: "Products: Apps and Tools Built With AI",
  description: "Everything Dan's Lab has built and put online: what each product is, who it is for, how it works and what it does not do yet.",
});

export default function ProductsPage() {
  return (
    <div className="pp-index">
      <header className="pp-index-hero">
        <SectionLabel n={2} title="PRODUCTS // WHAT THE LAB BUILT" />
        <h1>Built here. <em>Open to use.</em></h1>
        <p>
          Each page says what the product is, who it is for and how it works, and is plain about what it does not do yet.
        </p>
      </header>
      {PRODUCT_GROUPS.map((group) => (
        <section key={group.title} className="pp-group">
          <div className="pp-group-head">
            <h2 className="dl-h2">{group.title}</h2>
            <p>{group.blurb}</p>
          </div>
          <ul className="pp-cards">
            {group.ids.map((id) => {
              const product = productById(id);
              return product && <li key={id}><ProductCard product={product} priority={id === PRODUCT_GROUPS[0].ids[0]} /></li>;
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
