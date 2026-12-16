import Image from "next/image";
import type { CSSProperties } from "react";
import { AGENTS } from "@/lib/danslab-data";
import { SHIPS, TEAM, type TeamMember } from "@/lib/lab-data";

function AvatarTile({ member }: { member: TeamMember }) {
  if (member.avatar) {
    return (
      <div className="lab-team-avatar" style={{ ["--ring" as never]: member.color } as CSSProperties}>
        <Image src={member.avatar} alt={member.name} width={64} height={64} />
        <div className="lab-team-avatar-ring" />
      </div>
    );
  }
  const palette = member.avatarPalette ?? ["#333", "#555", "#777"];
  const [c1, c2, c3] = palette;
  return (
    <div
      className="lab-team-avatar is-crest"
      style={{
        ["--ring" as never]: member.color,
        background: `radial-gradient(120% 120% at 25% 20%, ${c3} 0%, ${c2} 35%, ${c1} 100%)`,
      } as CSSProperties}
    >
      <div className="lab-team-avatar-crest-glyph">{member.avatarGlyph}</div>
      <div className="lab-team-avatar-crest-stamp">PORTRAIT · PENDING</div>
      <div className="lab-team-avatar-ring" />
    </div>
  );
}

function TeamCard({ member, featured }: { member: TeamMember; featured?: boolean }) {
  const kindLabel = member.kind === "human" ? "HUMAN" : "AGENT";
  return (
    <article
      className={"lab-team-card" + (featured ? " is-featured" : "")}
      style={{ ["--member-color" as never]: member.color } as CSSProperties}
    >
      <div className="lab-team-card-head">
        <AvatarTile member={member} />
        <div className="lab-team-card-id">
          <div className="lab-team-card-kind">
            <span className={`lab-team-card-kind-dot is-${member.kind}`} />
            {kindLabel} · {member.handle}
          </div>
          <div className="lab-team-card-name">{member.name}</div>
          <div className="lab-team-card-role">{member.role}</div>
          <div className="lab-team-card-bench">{member.bench}</div>
        </div>
      </div>
      <div className="lab-team-card-tagline">
        <span className="lab-team-card-tagline-mark">&ldquo;</span>{member.tagline}
      </div>
      <div className="lab-team-card-bio">
        {member.bio.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="lab-team-card-signals">
        {member.signals.map((s) => <span key={s} className="lab-team-card-signal">{s}</span>)}
      </div>
      <div className="lab-team-card-stats">
        {member.stats.map((s) => (
          <div key={s.k}>
            <div className="lab-team-card-stat-k">{s.k}</div>
            <div className="lab-team-card-stat-v">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="lab-team-card-product">
        <span className="lab-team-card-product-label">SHIPS ▸</span>
        <span className="lab-team-card-product-val">{member.product}</span>
      </div>
    </article>
  );
}

export function LabTeam() {
  const dan = TEAM.find((m) => m.id === "dan");
  const rest = TEAM.filter((m) => m.id !== "dan");
  return (
    <section className="lab-section lab-team" id="team">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 05</span><span className="lab-eyebrow-rule" /><span>the roster</span>
          </div>
          <h2 className="lab-section-title">
            One <em>human</em>, one <em>fleet</em> — and the handful of agents who run the joint.
          </h2>
          <p className="lab-section-sub">
            Dan at the head of the bench. Two droplet agents — Dexter and Nano — doing the daily closures. David and Hermes on the Mac Studio, routing intent and scoping the day. Sienna and Memo are alumni: their droplets closed in October 2026, their products did not. Portraits pending are noted; the work is not.
          </p>
        </header>
        {dan && (
          <div className="lab-team-founder">
            <TeamCard member={dan} featured />
            <aside className="lab-team-founder-note">
              <div className="lab-team-founder-note-kicker">⌁ THE FOREMAN</div>
              <div className="lab-team-founder-note-quote">
                &ldquo;I don&apos;t code anymore. I <em>convene</em>. The fleet builds, SemeClaw decides, Hermes remembers. I just bring intent and approve the direction.&rdquo;
              </div>
              <div className="lab-team-founder-note-sig">— Dan, over morning espresso, Cluj-Napoca</div>
              <div className="lab-team-founder-note-meta">
                <div><b>{AGENTS.length}</b> agents supervised</div>
                <div><b>1</b> Telegram chat</div>
                <div><b>0</b> lines of code last quarter</div>
              </div>
            </aside>
          </div>
        )}
        <div className="lab-team-grid">
          {rest.map((m) => <TeamCard key={m.id} member={m} />)}
        </div>
        <footer className="lab-team-foot">
          <span className="lab-team-foot-rule" />
          <span className="lab-team-foot-txt">
            + the wider roster on the Mac Studio · paused until the core holds its targets · new agents enroll via <code>nervix-cli</code>
          </span>
          <span className="lab-team-foot-rule" />
        </footer>
      </div>
    </section>
  );
}

export function LabShips() {
  return (
    <section className="lab-section lab-ships-section" id="ships">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 06</span><span className="lab-eyebrow-rule" /><span>the ships</span>
          </div>
          <h2 className="lab-section-title">
            Five <em>live surfaces</em> — each one a bench that already shipped to the open web.
          </h2>
          <p className="lab-section-sub">
            These are not prototypes. Real URLs, real deploys, on the open web. Click any card to leave the lab and land where the work actually runs.
          </p>
        </header>
        <div className="lab-ships-grid">
          {SHIPS.map((s) => (
            <a
              key={s.id}
              className="lab-ship"
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              style={{ ["--ship-accent" as never]: s.accent } as CSSProperties}
            >
              <div className="lab-ship-bg">
                <div className="lab-ship-bg-glow" />
              </div>
              <div className="lab-ship-head">
                <div className="lab-ship-glyph">{s.glyph}</div>
                <div className="lab-ship-status">
                  <span className="lab-ship-status-dot" />
                  {s.status}
                </div>
              </div>
              <div>
                <div className="lab-ship-name">{s.name}</div>
                <div className="lab-ship-tagline">{s.tagline}</div>
              </div>
              <div className="lab-ship-blurb">{s.blurb}</div>
              <div className="lab-ship-stats">
                {s.stats.map((st) => (
                  <div key={st.k}>
                    <div className="lab-ship-stat-v">{st.v}</div>
                    <div className="lab-ship-stat-k">{st.k}</div>
                  </div>
                ))}
              </div>
              <div className="lab-ship-stack">
                {s.stack.map((t) => <span key={t} className="lab-ship-stack-tag">{t}</span>)}
              </div>
              <div className="lab-ship-foot">
                <div className="lab-ship-foot-owner">
                  <span className="lab-ship-foot-owner-dot" style={{ background: s.ownerColor, boxShadow: `0 0 8px ${s.ownerColor}` }} />
                  <span className="lab-ship-foot-owner-label">BY</span>
                  <span className="lab-ship-foot-owner-name">{s.ownerLabel}</span>
                  <span className="lab-ship-foot-owner-bench">· {s.bench}</span>
                </div>
                <div className="lab-ship-foot-cta">
                  <span>{s.urlLabel}</span>
                  <span className="lab-ship-foot-arrow">↗</span>
                </div>
              </div>
            </a>
          ))}
        </div>
        <footer className="lab-team-foot">
          <span className="lab-team-foot-rule" />
          <span className="lab-team-foot-txt">↗ external · opens in new tab · each surface maintained by its bench</span>
          <span className="lab-team-foot-rule" />
        </footer>
      </div>
    </section>
  );
}
