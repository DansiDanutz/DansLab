"use client";

import { ProductArt } from "@/components/danslab/ProductArt";
import { ProductCovers } from "@/components/danslab/ProductCovers";
import type { Product } from "@/lib/danslab-data";

/** The product's cover drawing. A client component, because the animated covers live in one. */
export function ProductCover({ product }: { product: Pick<Product, "id" | "color"> }) {
  const Art = ProductArt[product.id] ?? ProductCovers[product.id];
  return <div className="pp-cover" aria-hidden="true">{Art && <Art color={product.color} />}</div>;
}
