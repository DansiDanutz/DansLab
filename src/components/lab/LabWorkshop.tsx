import Link from "next/link";
import type { CSSProperties } from "react";
import { AGENT_MAP, BENCHES, BUILDS, INSTRUMENTS, LANES, RECIPE, type Bench, type Build } from "@/lib/lab-data";
import { MonogramTile } from "./MonogramTile";

function LabBenchCard({ bench }: { bench: Bench }) {
  const owner = AGENT_MAP.get(bench.ownerId);
  return (
    <article className="lab-bench">
      <div className="lab-bench-head">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div className="lab-bench-glyph">{bench.glyph}</div>
          <div>
            <div className="lab-bench-title">{bench.name}</div>
            <div className="lab-bench-subtitle">bench · {bench.subtitle}</div>
          </div>
        </div>
        <div className="lab-bench-heat">
          <span className="lab-bench-heat-label">HEAT</span>
          <div className="lab-bench-heat-bar">
            <div className="lab-bench-heat-fill" style={{ width: `${bench.heat * 100}%` }} />
          </div>
        </div>
      </div>
      <div className="lab-bench-owner">
        <MonogramTile id={bench.ownerId} size={34} />
        <div>
          <div className="lab-bench-owner-name">{owner?.name ?? bench.ownerId}</div>
          <div className="lab-bench-owner-role">{owner?.role ?? ""}</div>
        </div>
      </div>
      <div className="lab-bench-wip-label">TYPICAL WORK</div>
      <div className="lab-bench-wip">{bench.wip}</div>
      <div className="lab-bench-tools">
        {bench.tools.map((t) => (
          <span key={t} className="lab-bench-tool">{t}</span>
        ))}
      </div>
      <div className="lab-bench-log">
        {bench.log.map((row, i) => (
          <div key={i} className="lab-bench-log-row">
            <span className="lab-bench-log-time">−{row.t}</span>
            <span className={`lab-bench-log-kind is-${row.kind}`}>{row.kind}</span>
            <span>{row.txt}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

export function LabFloor() {
  return (
    <section className="lab-section" id="floor">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 01</span><span className="lab-eyebrow-rule" /><span>the floor plan</span>
          </div>
          <h2 className="lab-section-title">
            Seven <em>benches</em>. Each with a human-assigned owner.
          </h2>
          <p className="lab-section-sub">
            The lab isn&apos;t an org chart — it&apos;s a workshop. Each bench has its own vocabulary, its own tools, its own cadence. Heat and the log lines illustrate a normal day; they are not live readings.
          </p>
        </header>
        <div className="lab-floor">
          <div className="lab-floor-stamp">⌁ LAB · FLOOR · 2026.Q4</div>
          {BENCHES.map((b) => <LabBenchCard key={b.id} bench={b} />)}
        </div>
      </div>
    </section>
  );
}

function LabBuildCard({ build }: { build: Build }) {
  const lane = LANES.find((l) => l.id === build.lane);
  const riskClass = build.risk === "low" ? "is-low" : build.risk === "med" ? "is-med" : build.risk === "done" ? "is-done" : "is-none";
  return (
    <div className="lab-card" style={{ ["--lane-color" as never]: lane?.color } as CSSProperties}>
      <div className="lab-card-title">{build.title}</div>
      <div className="lab-card-repo">{build.repo}</div>
      <div className="lab-card-agents">
        {build.agents.slice(0, 3).map((id) => <MonogramTile key={id} id={id} size={22} />)}
      </div>
      <div className="lab-card-meta">
        <span className="lab-card-eta">{build.lines > 0 ? `${build.lines} loc · ` : ""}{build.eta}</span>
        <span className={`lab-card-risk ${riskClass}`}>{build.risk}</span>
      </div>
    </div>
  );
}

export function LabLanes() {
  const lanes = LANES.map((lane) => ({ ...lane, builds: BUILDS.filter((build) => build.lane === lane.id) }));
  return (
    <section className="lab-section" id="builds">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 02</span><span className="lab-eyebrow-rule" /><span>the board</span>
          </div>
          <h2 className="lab-section-title">
            Every build moves <em>left to right</em>, one gate at a time.
          </h2>
          <p className="lab-section-sub">
            An example board, not a live feed. Drafting is intake, Live is deployed, and in between is where the lab lives. What really merged this week is on the <Link href="/shipped">Shipped</Link> page.
          </p>
        </header>
        <div className="lab-lanes">
          {lanes.map((lane) => (
            <div key={lane.id} className="lab-lane">
              <div className="lab-lane-head">
                <div className="lab-lane-title">
                  <span className="lab-lane-glyph" style={{ color: lane.color }}>{lane.glyph}</span>
                  {lane.name}
                </div>
                <span className="lab-lane-count">{lane.builds.length}</span>
              </div>
              <div className="lab-lane-body">
                {lane.builds.map((b) => <LabBuildCard key={b.id} build={b} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LabRecipe() {
  return (
    <section className="lab-section" id="recipe">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 03</span><span className="lab-eyebrow-rule" /><span>the recipe</span>
          </div>
          <h2 className="lab-section-title">
            How an idea becomes <em>live code</em>, in nine steps.
          </h2>
          <p className="lab-section-sub">
            Every build moves through this path. Dan is the first hand on it and the last signature; the agents do the middle eight.
          </p>
        </header>
        <div className="lab-recipe">
          {RECIPE.map((step) => {
            const agent = AGENT_MAP.get(step.agent);
            const color = agent?.color ?? "#c0392b";
            return (
              <article key={step.n} className="lab-step">
                <div className="lab-step-n">{step.n}</div>
                <div>
                  <div className="lab-step-head">
                    <div className="lab-step-heading">{step.heading}</div>
                    <span className="lab-step-agent">
                      <span className="lab-step-agent-dot" style={{ background: color, boxShadow: `0 0 8px ${color}66` }} />
                      {agent?.name ?? step.agent} <span style={{ color: "var(--dl-accent-hot)", marginLeft: 4 }}>{step.verb}</span>
                    </span>
                  </div>
                  <p className="lab-step-detail">{step.detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LabInstruments() {
  return (
    <section className="lab-section" id="instruments">
      <div className="lab-wrap">
        <header className="lab-section-head">
          <div className="lab-eyebrow">
            <span>§ 04</span><span className="lab-eyebrow-rule" /><span>instruments</span>
          </div>
          <h2 className="lab-section-title">
            The <em>control panel</em> — every number the foreman checks before bed.
          </h2>
          <p className="lab-section-sub">
            Counted from GitHub and the lab&rsquo;s own records, and refreshed every week.
          </p>
        </header>
        <div className="lab-instruments">
          {INSTRUMENTS.map((inst) => (
            <div key={inst.id} className="lab-inst">
              <div className="lab-inst-label">{inst.label}</div>
              <div className="lab-inst-value">
                {inst.value.toLocaleString("en-US")}
                {inst.unit && <span className="lab-inst-unit">{inst.unit}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
