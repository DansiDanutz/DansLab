import { LabHero } from "@/components/lab/LabHero";
import { LabShips, LabTeam } from "@/components/lab/LabRoster";
import { LabFloor, LabInstruments, LabLanes, LabRecipe } from "@/components/lab/LabWorkshop";
import { heroFeed } from "@/lib/hero-feed";
import { pageMetadata } from "@/lib/page-metadata";
import { fetchShipLog } from "@/lib/shiplog";

// Rebuilt at most once an hour, so the build log follows GitHub without a deploy.
export const revalidate = 3600;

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
