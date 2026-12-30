import Link from "next/link";
import { STATS } from "@/lib/danslab-data";
import type { StatusReport } from "@/lib/status";
import { StatusStripView } from "./StatusStrip";

// The headline already says how many agents and products there are.
const SHOWN_STATS = ["PRs merged", "Active repos"];

export function ProofStrip({ report }: { report: StatusReport }) {
  return (
    <section className="home-proof" aria-label="The lab in numbers">
      <StatusStripView report={report} />
      {STATS.filter((stat) => SHOWN_STATS.includes(stat.label)).map((stat) => (
        <Link key={stat.label} className="home-stat" href="/shipped">
          <b>{stat.value.toLocaleString("en-US")}{stat.suffix}</b> {stat.label}
          <span>{stat.sub}</span>
        </Link>
      ))}
    </section>
  );
}
