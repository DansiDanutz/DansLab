import { LabHero } from "@/components/lab/LabHero";
import { LabShips, LabTeam } from "@/components/lab/LabRoster";
import { LabFloor, LabInstruments, LabLanes, LabRecipe } from "@/components/lab/LabWorkshop";
import { heroFeed } from "@/lib/hero-feed";
import { pageMetadata } from "@/lib/page-metadata";
import { fetchShipLog } from "@/lib/shiplog";

// GitHub is read once an hour; the page is rebuilt more often so the ages in the build log stay
// true and a failed read does not stick.
export const revalidate = 300;

export const metadata = pageMetadata({
  path: "/lab",
  title: "How AI Agents Build Software Here",
  description:
    "Inside the workshop: seven benches, the nine steps from idea to live code, the latest merges from GitHub, and the products already shipped.",
});

export default async function LabPage() {
  const feed = heroFeed(await fetchShipLog(), new Date());
  return (
    <div className="lab-root eco-fullbleed">
      <LabHero feed={feed} />
      <LabFloor />
      <LabLanes />
      <LabRecipe />
      <LabInstruments />
      <LabTeam />
      <LabShips />
    </div>
  );
}
