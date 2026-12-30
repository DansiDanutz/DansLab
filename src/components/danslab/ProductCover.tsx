"use client";

import { ProductArt } from "./ProductArt";
import { ProductCovers } from "./ProductCovers";

/** Cover art by product id. A client component, because a server one cannot look inside the registries. */
export function ProductCover({ id, color }: { id: string; color: string }) {
  const Art = ProductArt[id] ?? ProductCovers[id];
  return Art ? <Art color={color} /> : null;
}
