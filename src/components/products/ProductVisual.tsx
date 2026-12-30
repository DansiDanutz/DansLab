import type { CSSProperties } from "react";
import Image from "next/image";

import type { Product } from "@/lib/danslab-data";
import type { ProductShot } from "@/lib/product-pages";

/** Hands the product's colour to products.css. */
export const productColor = (product: Product) => ({ "--p-color": product.color }) as CSSProperties;

export function ShotFigure({ shot, sizes, priority = false }: { shot: ProductShot; sizes: string; priority?: boolean }) {
  return (
    <figure className="pp-shot">
      <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes={sizes} priority={priority} />
      <figcaption>{shot.caption}</figcaption>
    </figure>
  );
}
