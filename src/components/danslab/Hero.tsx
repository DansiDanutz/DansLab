"use client";

import { AGENTS, PRODUCTS } from "@/lib/danslab-data";
import type { HeroFeed } from "@/lib/hero-feed";
import { LivePill, SectionLabel, TickerRow, useTicker, useUtcClock } from "./atoms";

const VISIBLE_ROWS = 6;

export function Hero({ feed, onEnterLab, onViewEcosystem }: {
  feed: HeroFeed;
  onEnterLab?: () => void;
  onViewEcosystem?: () => void;
}) {
  return (
    <section className="dl-hero">
      <SectionLabel n={1} title="DANSLAB // MANIFEST" />

      <div className="dl-hero-grid">
        <div className="dl-hero-left">
          <LivePill messages={feed.headlines} />

          <h1 className="dl-hero-title">
            A human-led<br />
            <span className="dl-title-accent">autonomous AI lab</span><br />
            running while Dan sleeps.
          </h1>

          <p className="dl-hero-lede">
            <span className="dl-drop">D</span>ansLab is a fleet of <em>{AGENTS.length} agents</em> orchestrated across
            two DigitalOcean droplets and a Mac Studio. They build, ship, research, trade,
            and escalate to Dan over Telegram — around the clock, across {PRODUCTS.length} flagship surfaces,
            including Nervix.ai, NervixPay, Fake / Real, Zmarty and the live WorldCup Central channel,
            on one budget.
          </p>

          <div className="dl-hero-actions">
            <button type="button" className="dl-btn-primary" onClick={onEnterLab}>
              Enter the Lab
              <span className="dl-btn-arrow">→</span>
            </button>
            <button type="button" className="dl-btn-ghost" onClick={onViewEcosystem}>
              View ecosystem
            </button>
            <a className="dl-btn-link" href="https://github.com/DansiDanutz/DansLab" target="_blank" rel="noreferrer noopener">
              <span className="dl-link-dot" /> github.com/DansiDanutz
            </a>
          </div>

          <div className="dl-hero-metabar">
            <span>POWERED BY <b>HERMES</b></span>
            <span className="dl-dot-sep">·</span>
            <span>FRANKFURT / CLUJ</span>
            <span className="dl-dot-sep">·</span>
            <span>GPT · GLM · CLAUDE · GROK</span>
          </div>
        </div>

        <HeroTerminal feed={feed} />
      </div>
    </section>
  );
}

function HeroTerminal({ feed }: { feed: HeroFeed }) {
  const { activity, emptyNote } = feed;
  const t = useTicker(1800);
  const clock = useUtcClock();
  const rows = Math.min(VISIBLE_ROWS, activity.length);
  const visible = Array.from({ length: rows }, (_, i) => activity[(t + i) % activity.length]);

  return (
    <div className="dl-terminal">
      <div className="dl-terminal-head">
        <div className="dl-terminal-lights">
          <span style={{ background: "#c0392b" }} />
          <span style={{ background: "#d4a017" }} />
          <span style={{ background: "#22c55e" }} />
        </div>
        <div className="dl-terminal-title">dan@danslab ~ % tail -f fleet.log</div>
        <div className="dl-terminal-meta">{`UTC ${clock ?? "--:--:--"}`}</div>
      </div>
      <div className="dl-terminal-body">
        <div className="dl-terminal-box">
          <span className="dl-terminal-box-title">DANS / LAB</span>
          <p>two droplets · one mac · one boss</p>
          <p>{`${AGENTS.length} agents · no sleep`}</p>
        </div>
        {visible.map((item) => (
          <TickerRow key={`${t}-${item.id}`} item={item} agents={AGENTS} />
        ))}
        {rows === 0 ? <p className="dl-ticker-empty">{emptyNote}</p> : null}
        <div className="dl-terminal-prompt">
          <span className="dl-prompt-glyph">dexter@fleet ▸</span>
          <span className="dl-caret" />
        </div>
      </div>
    </div>
  );
}
