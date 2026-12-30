import type { Metadata } from "next";
import { ContactBand } from "@/components/danslab/ContactBand";
import { Hero } from "@/components/danslab/Hero";
import { HowItWorks } from "@/components/danslab/HowItWorks";
import { JoinSkool } from "@/components/danslab/JoinSkool";
import { LatestEpisode } from "@/components/danslab/LatestEpisode";
import { Products } from "@/components/danslab/Products";
import { ProofStrip } from "@/components/danslab/ProofStrip";
import { nightShift } from "@/lib/night-shift";
import { pageAlternates } from "@/lib/page-metadata";
import { fetchShipLog } from "@/lib/shiplog";
import { getStatusReport } from "@/lib/status";
import { getYoutubeStats } from "@/lib/youtube-stats";
import "@/styles/home.css";

// The live parts (merges, product checks, latest episode) refresh themselves; rebuild the
// page every five minutes so the product checks stay current.
export const revalidate = 300;

// Title, description and link preview come from the layout.
export const metadata: Metadata = { alternates: pageAlternates("/") };

export default async function Home() {
  const [yt, shipLog, report] = await Promise.all([getYoutubeStats(), fetchShipLog(), getStatusReport()]);
  const youtubeKpi = yt ? `${yt.subscribers} subscribers${yt.videos ? `, ${yt.videos} videos` : ""}` : undefined;
  return (
    <div className="home">
      <Hero shift={nightShift(shipLog, new Date())} />
      <ProofStrip report={report} />
      <Products states={Object.fromEntries(report.products.map(({ id, state }) => [id, state]))} youtubeKpi={youtubeKpi} />
      <HowItWorks />
      <LatestEpisode />
      <JoinSkool />
      <ContactBand />
    </div>
  );
}
