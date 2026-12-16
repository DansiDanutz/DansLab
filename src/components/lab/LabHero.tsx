import { AGENTS, PRODUCTS } from "@/lib/danslab-data";
import type { HeroFeed } from "@/lib/hero-feed";
import { PRS_MERGED_30D, PRS_MERGED_UNIT } from "@/lib/lab-data";
import { VIDEOS } from "@/lib/videos";

const LOG_ROWS = 7;

export function LabHero({ feed }: { feed: HeroFeed }) {
  const newest = feed.activity.slice(0, LOG_ROWS);
  return (
    <section className="lab-hero">
      <div className="lab-wrap">
        <div className="lab-hero-inner">
          <div>
            <div className="lab-hero-meta">
              <span>§ 03 · THE WORKSHOP</span>
              <span>7 BENCHES · {AGENTS.length} AGENTS</span>
              <span>ALWAYS BUILDING</span>
            </div>
            <h1 className="lab-hero-title">
              <span className="lab-hero-drop">T</span>he <span className="lab-hero-italic">workshop</span>
              <span className="lab-hero-amp"> — </span>where the fleet <span className="lab-hero-italic">actually</span> builds.
            </h1>
            <p className="lab-hero-sub">
              The Ecosystem is the <em>map</em>. SemeClaw is the <em>table</em>. <em>The Lab is the bench</em> — seven stations where agents forge new bots, ship product, write code, run workflows, convene rooms, and learn from yesterday. The build log here is real: every line is a merge or a release on GitHub.
            </p>
            <div className="lab-hero-ctas">
              <a className="lab-btn lab-btn-primary" href="#floor">Tour the floor <span>→</span></a>
              <a className="lab-btn lab-btn-ghost" href="#recipe">How a build flows</a>
            </div>
            <div className="lab-hero-stamp">
              <span className="lab-hero-stamp-glyph">⚒</span>
              <div>
                <div className="lab-hero-stamp-title">Humans at the head of every bench</div>
                <div className="lab-hero-stamp-by">— Dan · foreman · cluj-napoca</div>
              </div>
            </div>
          </div>

          <div className="lab-hero-card">
            <header className="lab-hero-card-head">
              <span>LAB/LIVE · build.log</span>
              <div className="lab-hero-card-dots">
                <span className="lab-hero-card-dot is-red" />
                <span className="lab-hero-card-dot is-yellow" />
                <span className="lab-hero-card-dot is-green" />
              </div>
            </header>
            <div className="lab-hero-card-body">
              {newest.map((item) => (
                <div key={item.id} className="lab-hero-card-line">
                  <span className="lab-hero-card-line-time">{item.age}</span>
                  <span className="lab-hero-card-line-mark">▸</span>
                  <span style={{ color: "var(--gold)" }}>{item.verb}</span>
                  <span>{item.target}</span>
                </div>
              ))}
              {newest.length === 0 ? <p>{feed.emptyNote}</p> : null}
              <div className="lab-hero-card-blink">
                <span className="lab-hero-caret">▌</span> waiting on next build…
              </div>
            </div>
            <footer className="lab-hero-card-foot">
              <div>PRs · 30d<b>{`${PRS_MERGED_30D}${PRS_MERGED_UNIT}`}</b></div>
              <div>products live<b>{PRODUCTS.length}</b></div>
              <div>agents<b>{AGENTS.length}</b></div>
              <div>videos<b>{VIDEOS.length}</b></div>
            </footer>
          </div>
        </div>
      </div>
    </section>
  );
}
