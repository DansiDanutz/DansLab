"use client";

import { useEffect, useRef } from "react";
import { ProductArt } from "@/components/danslab/ProductArt";
import { ProductCovers } from "@/components/danslab/ProductCovers";
import type { Product } from "@/lib/danslab-data";

/**
 * The product's cover drawing. A client component, because the animated covers live in one.
 * A drawing only moves while it is on screen, and never when the visitor asked for less motion:
 * CSS cannot stop the SVG's own animations, so this does.
 */
export function ProductCover({ product }: { product: Pick<Product, "id" | "color"> }) {
  const ref = useRef<HTMLDivElement>(null);
  const Art = ProductArt[product.id] ?? ProductCovers[product.id];

  useEffect(() => {
    const cover = ref.current;
    if (!cover || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      for (const svg of cover.querySelectorAll("svg")) {
        if (visible && !motion.matches) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    update();
    observer.observe(cover);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  return <div className="pp-cover" aria-hidden="true" ref={ref}>{Art && <Art color={product.color} />}</div>;
}
