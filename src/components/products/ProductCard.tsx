import Image from "next/image";

import type { Product } from "@/lib/danslab-data";
import { productHref, productWithPage } from "@/lib/product-pages";
import { ProductCover } from "./ProductCover";
import { productColor } from "./ProductVisual";

const CARD_SIZES = "(max-width: 640px) 92vw, (max-width: 1100px) 45vw, 310px";

/** A product as a link: to its page here, or straight to the product when it has none. */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const page = productWithPage(product.id)?.page;
  const href = productHref(product.id);
  const external = href.startsWith("http");
  const cover = page?.shots[0];
  return (
    <a
      className="pp-card"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      style={productColor(product)}
    >
      <div className="pp-card-art">
        {cover ? <Image src={cover.src} width={cover.width} height={cover.height} alt="" sizes={CARD_SIZES} priority={priority} /> : <ProductCover id={product.id} color={product.color} />}
      </div>
      <div className="pp-card-body">
        <h3>{product.name}</h3>
        <p>{page?.tagline ?? product.desc}</p>
        <span className="pp-card-stage">{page?.stage ?? product.kpi}{external && " ↗"}</span>
      </div>
    </a>
  );
}
