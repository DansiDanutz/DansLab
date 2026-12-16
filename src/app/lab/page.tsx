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
  title: "The Lab",
  description:
    "The workshop: seven benches and who runs them, how an idea becomes live code in nine steps, the latest merges from GitHub, the team and the products already shipped.",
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
