"use client";

import { useState, type ReactNode } from "react";
import type { Agent } from "@/lib/danslab-data";
import type { HeroFeed } from "@/lib/hero-feed";
import { Hero } from "./Hero";
import { StatStrip } from "./StatStrip";
import { AgentGrid } from "./AgentGrid";
import { Products } from "./Products";
import { Drawer } from "./Drawer";

type HomeShellProps = {
  heroFeed: HeroFeed;
  youtubeKpi?: string;
  // Server-rendered live sections, passed in from the page.
  statusBand?: ReactNode;
  episode?: ReactNode;
  shipped?: ReactNode;
  community?: ReactNode;
};

export function HomeShell({ heroFeed, youtubeKpi, statusBand, episode, shipped, community }: HomeShellProps) {
  const [openAgent, setOpenAgent] = useState<Agent | null>(null);

  const scrollTo = (sel: string) => {
    const el = document.querySelector(sel);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <>
      <Hero
        feed={heroFeed}
        onEnterLab={() => scrollTo("#dl-agents")}
        onViewEcosystem={() => scrollTo("#dl-products")}
      />
      {statusBand}
      <StatStrip />
      {episode}
      <AgentGrid onOpen={setOpenAgent} />
      <Products youtubeKpi={youtubeKpi} />
      {shipped}
      {community}
      {openAgent && <Drawer agent={openAgent} onClose={() => setOpenAgent(null)} />}
    </>
  );
}
