import { ShippedView } from "@/components/danslab/ShipPulse";
import { fetchShipLog } from "@/lib/shiplog";
import { pageMetadata } from "@/lib/page-metadata";

// Rebuilt at most once an hour, so new merges appear without a deploy.
export const revalidate = 3600;

export const metadata = pageMetadata({
  path: "/shipped",
  title: "Shipped",
  description:
    "What the lab shipped this week: every pull request merged across Dan's public GitHub repos in the last 7 days, updated hourly.",
});

export default async function ShippedPage() {
  return <ShippedView log={await fetchShipLog()} />;
}
