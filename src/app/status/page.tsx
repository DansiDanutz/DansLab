import type { Metadata } from "next";
import { SectionLabel } from "@/components/danslab/atoms";
import { StatusBoard } from "@/components/danslab/StatusStrip";
import { SLOW_THRESHOLD_MS, getStatusReport } from "@/lib/status";

// Checked again at most every five minutes (matches CHECK_INTERVAL_SECONDS in lib/status).
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Status",
  description: "Live status of every DansLab product, checked every five minutes: up, slow or down, with response times.",
  alternates: { canonical: "/status" },
};

export default async function StatusPage() {
  const report = await getStatusReport();
  return (
    <div className="status-page">
      <header className="contact-hero">
        <SectionLabel n={8} title="STATUS // LIVE CHECKS" />
        <h1>
          Every product, <em>checked</em> every five minutes.
        </h1>
        <p>
          We open each product the lab lists, the way you would. It is up when it answers, slow when it takes
          more than {SLOW_THRESHOLD_MS / 1000} seconds or a page is missing, and down when the server fails or
          does not answer at all. A login or bot wall still counts as up.
        </p>
      </header>
      <StatusBoard report={report} />
    </div>
  );
}
