// How the home page arranges PRODUCTS: a few with cover art, the rest in a grouped list.
// A test checks that every product appears exactly once.
import { PRODUCTS, type Product } from "./danslab-data";

const FEATURED_IDS = ["nervix", "nervixpay", "fakereal", "openplayers", "zmarty", "phoneexplorer"] as const;

const MORE_GROUPS = [
  { title: "Agents and payments", ids: ["nervixworld", "nervixspace"] },
  { title: "Markets", ids: ["semeos", "dailystock"] },
  { title: "Games", ids: ["reality", "preflop", "shikaku", "worldcup26"] },
  { title: "Tools", ids: ["repoaudit", "streamstudio", "adnow"] },
  { title: "Channels", ids: ["danslabvideo", "dexty", "youtube"] },
] as const;

export type ProductGroup = Readonly<{ title: string; products: readonly Product[] }>;

const pick = (ids: readonly string[]): readonly Product[] =>
  ids.flatMap((id) => PRODUCTS.filter((product) => product.id === id));

export const FEATURED_PRODUCTS = pick(FEATURED_IDS);

const placed = new Set<string>([...FEATURED_IDS, ...MORE_GROUPS.flatMap((group) => group.ids)]);
const unplaced = PRODUCTS.filter((product) => !placed.has(product.id));

export const PRODUCT_GROUPS: readonly ProductGroup[] = [
  ...MORE_GROUPS.map(({ title, ids }) => ({ title, products: pick(ids) })),
  // A product added to the data still shows before anyone files it above.
  ...(unplaced.length > 0 ? [{ title: "New", products: unplaced }] : []),
];
