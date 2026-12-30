import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/ecosystem",
  title: "AI Agent Architecture Map",
  description:
    "See how DansLab runs its AI agents: every agent, channel and service in five tiers, with four real workflows traced from Telegram to GitHub and Vercel.",
});

export default function EcosystemLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
