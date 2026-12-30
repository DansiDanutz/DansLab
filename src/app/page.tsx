import type { Metadata } from "next";
import { HomeShell } from "@/components/danslab/HomeShell";
import { JoinSkool } from "@/components/danslab/JoinSkool";
import { LatestEpisode } from "@/components/danslab/LatestEpisode";
import { ShipPulseView } from "@/components/danslab/ShipPulse";
import { StatusStrip } from "@/components/danslab/StatusStrip";
import { heroFeed } from "@/lib/hero-feed";
import { pageAlternates } from "@/lib/page-metadata";
import { fetchShipLog } from "@/lib/shiplog";
import { getYoutubeStats } from "@/lib/youtube-stats";

// The live sections (status, ship log, latest episode) refresh themselves; rebuild the
// page every five minutes so the status band stays current.
export const revalidate = 300;

// Title, description and link preview come from the layout.
export const metadata: Metadata = { alternates: pageAlternates("/") };

export default async function Home() {
  const [yt, shipLog] = await Promise.all([getYoutubeStats(), fetchShipLog()]);
  const youtubeKpi = yt
    ? `${yt.subscribers} subscribers${yt.videos ? ` · ${yt.videos} videos` : ""}`
    : undefined;
  return (
    <HomeShell
      heroFeed={heroFeed(shipLog, new Date())}
      youtubeKpi={youtubeKpi}
      statusBand={<StatusStrip />}
      episode={<LatestEpisode n={2} />}
      shipped={<ShipPulseView log={shipLog} />}
      community={<JoinSkool n={6} />}
    />
  );
}
