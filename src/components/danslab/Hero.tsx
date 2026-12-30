import Image from "next/image";
import Link from "next/link";
import { AGENTS, PRODUCTS } from "@/lib/danslab-data";
import type { NightShift } from "@/lib/night-shift";
import { SHIP_OWNER } from "@/lib/shiplog";
import { SectionLabel } from "./atoms";
import { ClujClock } from "./ClujClock";
import { NightShiftChart } from "./NightShiftChart";

export function Hero({ shift }: { shift: NightShift | null }) {
  return (
    <section className="home-hero">
      <SectionLabel n={1} title="DANSLAB // CLUJ-NAPOCA" />
      <div className="home-hero-top">
        <div>
          <h1 className="dl-hero-title">
            One founder. {AGENTS.length} AI agents.<br /> A software lab that works the <span className="dl-title-accent">night shift</span>.
          </h1>
          <p className="home-lede">
            Dan Semenescu sets the direction. The agents write, test and ship the code: payments, fact-checking,
            market tools and games. {PRODUCTS.length} products and channels so far.
          </p>
          <div className="home-actions">
            <a className="dl-btn-primary" href="#dl-products">See the products</a>
            <Link className="dl-btn-ghost" href="/contact">Talk to Dan</Link>
          </div>
        </div>
        <Link className="home-dan" href="/story">
          <Image src="/avatars/dan.jpg" alt="Illustrated portrait of Dan Semenescu" width={1024} height={1024} sizes="(max-width: 720px) 64px, 280px" priority />
          <span className="home-dan-name">Dan Semenescu</span>
          <span className="home-dan-role">Founder, and the only human here</span>
          <ClujClock />
        </Link>
      </div>
      {shift ? <NightShiftChart data={shift} /> : (
        <p className="shift-empty">
          The GitHub feed is not answering right now, so there is no chart to show.{" "}
          <a href={`https://github.com/${SHIP_OWNER}`} target="_blank" rel="noopener noreferrer">See the work on GitHub</a>
        </p>
      )}
    </section>
  );
}
