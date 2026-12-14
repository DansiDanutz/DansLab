import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ecosystem",
  description:
    "Architecture map of the DansLab fleet — every agent, channel and service in five tiers, with four real workflows (a day in the lab, bug fix, ship feature, learn) traced end-to-end across Telegram, GitHub and Vercel.",
};

export default function EcosystemLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
