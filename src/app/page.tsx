import { HomeShell } from "@/components/danslab/HomeShell";
import { JoinSkool } from "@/components/danslab/JoinSkool";
import { LatestEpisode } from "@/components/danslab/LatestEpisode";
import { ShipPulse } from "@/components/danslab/ShipPulse";
import { StatusStrip } from "@/components/danslab/StatusStrip";
import { getYoutubeStats } from "@/lib/youtube-stats";

// The live sections (status, ship log, latest episode) refresh themselves; rebuild the
// page every five minutes so the status band stays current.
export const revalidate = 300;

export default async function Home() {
  const yt = await getYoutubeStats();
  const youtubeKpi = yt
    ? `${yt.subscribers} subscribers${yt.videos ? ` · ${yt.videos} videos` : ""}`
    : undefined;
  return (
    <HomeShell
      youtubeKpi={youtubeKpi}
      statusBand={<StatusStrip />}
      episode={<LatestEpisode n={2} />}
      shipped={<ShipPulse />}
      community={<JoinSkool n={6} />}
    />
  );
}
