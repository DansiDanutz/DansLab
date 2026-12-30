// How the home page arranges PRODUCTS: a few with a picture, the rest listed in the groups
// that /products uses. A test checks that every product appears exactly once.
import type { Product } from "./danslab-data";
import { PRODUCT_GROUPS, productById } from "./product-pages";

const FEATURED_IDS: readonly string[] = ["nervixpay", "openplayers", "nervix", "phoneexplorer", "nervixworld", "fakereal"];

export type HomeProductGroup = Readonly<{ title: string; products: readonly Product[] }>;

const pick = (ids: readonly string[]): readonly Product[] =>
  ids.flatMap((id) => {
    const product = productById(id);
    return product ? [product] : [];
  });

export const FEATURED_PRODUCTS = pick(FEATURED_IDS);

export const MORE_PRODUCTS: readonly HomeProductGroup[] = PRODUCT_GROUPS.map(({ title, ids }) => ({
  title,
  products: pick(ids.filter((id) => !FEATURED_IDS.includes(id))),
})).filter((group) => group.products.length > 0);
