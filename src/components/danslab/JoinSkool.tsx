import "@/styles/spotlight.css";
import { SKOOL_SECTION_NUMBER, SkoolInvite } from "@/components/danslab/SkoolInvite";

// Home page call to action for AiForAll, the lab's free Skool community.
export function JoinSkool({ n = SKOOL_SECTION_NUMBER }: { n?: number }) {
  return <SkoolInvite n={n} />;
}
