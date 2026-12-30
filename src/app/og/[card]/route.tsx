import { SHARE_CARDS, shareCardBySlug } from "@/lib/share-cards";
import { renderShareImage } from "@/lib/share-image";

// Every image is drawn once, at build time; any other name is a 404.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SHARE_CARDS.map(({ slug }) => ({ card: `${slug}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ card: string }> }) {
  const card = shareCardBySlug((await params).card.replace(/\.png$/, ""));
  return card ? renderShareImage(card) : new Response("Not found", { status: 404 });
}
