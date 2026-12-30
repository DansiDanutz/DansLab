import { ShippedView } from "@/components/danslab/ShipPulse";
import { fetchShipLog } from "@/lib/shiplog";
import { pageMetadata } from "@/lib/page-metadata";

// GitHub is read once an hour; the page is rebuilt more often so a failed read does not stick.
export const revalidate = 300;

export const metadata = pageMetadata({
  path: "/shipped",
  title: "What the Lab Shipped This Week",
  description:
    "Every pull request merged across the lab's public GitHub repositories in the last 7 days, updated hourly, with a feed you can follow.",
});

export default async function ShippedPage() {
  return <ShippedView log={await fetchShipLog()} />;
}
