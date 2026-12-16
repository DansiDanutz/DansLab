"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Layers,
  Mic,
  PauseCircle,
  Printer,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  filterBriefsWithMatchingSetups,
  filterTradingTips,
  formatOutcomeBadge,
  formatRegimeLabel,
  formatTipPrice,
  mergeRefreshedHistory,
  type DirectionFilter,
  type OutcomeFilter,
  type TradingBriefItem,
  type TradingHistoryLoadResult,
  type TradingTipItem,
} from "@/lib/trading-tips-history";
import { formatUtcTime } from "@/lib/utc-time";
import { ShowMore, usePaged } from "./ShowMore";

const AUTO_REFRESH_MS = 60_000;

function directionClass(dir: TradingTipItem["direction"]): string {
  if (dir === "LONG") return "is-long";
  if (dir === "SHORT") return "is-short";
  return "is-wait";
}

function TipCard({
  tip,
  brief,
}: {
  tip: TradingTipItem;
  brief?: TradingBriefItem;
}) {
  const outcome = formatOutcomeBadge(tip.outcome);
  const DirIcon = tip.direction === "LONG" ? ArrowUpRight : tip.direction === "SHORT" ? ArrowDownRight : PauseCircle;

  return (
    <article className={`th-tip-card ${directionClass(tip.direction)}`}>
      <header className="th-tip-head">
        <div className="th-tip-ident">
          <span className={`th-dir-badge ${directionClass(tip.direction)}`}>
            <DirIcon size={14} aria-hidden />
            {tip.direction}
          </span>
          <h3 className="th-symbol">{tip.symbol}/USDT</h3>
          <span className="th-pill">{tip.conviction}% conviction</span>
          <span className="th-pill">max {tip.maxLeverage}x</span>
          <span className="th-pill">R:R {tip.riskReward.toFixed(2)}x</span>
          <span className="th-pill">{tip.timeframe}</span>
        </div>

        <div className="th-tip-status">
          <span className={`th-outcome-badge is-${outcome.tone}`}>{outcome.label}</span>
          <time className="th-time" dateTime={tip.generatedAt}>
            {formatUtcTime(tip.generatedAt)}
          </time>
        </div>
      </header>

      <div className="th-levels-grid">
        <div className="th-level">
          <span>Entry Zone</span>
          <strong>
            {formatTipPrice(tip.entryLow)} – {formatTipPrice(tip.entryHigh)}
          </strong>
        </div>
        <div className="th-level is-sl">
          <span>Stop Loss</span>
          <strong>{formatTipPrice(tip.stopLoss)}</strong>
        </div>
        <div className="th-level is-tp">
          <span>Target 1 (TP1)</span>
          <strong>{formatTipPrice(tip.tp1)}</strong>
        </div>
        <div className="th-level is-tp">
          <span>Target 2 (TP2)</span>
          <strong>{formatTipPrice(tip.tp2)}</strong>
        </div>
        <div className="th-level">
          <span>Snapshot Price</span>
          <strong>{formatTipPrice(tip.snapshotPrice)}</strong>
        </div>
        <div className="th-level">
          <span>12h Replay P&amp;L</span>
          <strong
            className={
              typeof tip.outcome?.pnlPct === "number"
                ? tip.outcome.pnlPct >= 0
                  ? "is-pos"
                  : "is-neg"
                : ""
            }
          >
            {typeof tip.outcome?.pnlPct === "number"
              ? `${tip.outcome.pnlPct >= 0 ? "+" : ""}${tip.outcome.pnlPct.toFixed(2)}%`
              : "Awaiting 1h bars"}
          </strong>
        </div>
      </div>

      <div className="th-tip-body">
        <p className="th-thesis">
          <strong>Thesis:</strong> {tip.thesis || "Multi-source derivatives and Zmarty confluence setup."}
        </p>
        <div className="th-meta-rows">
          <div>
            <span>Zmarty Confirmation:</span> {tip.zmartyConfirm || "Recorded in brief"}
          </div>
          <div>
            <span>Invalidation:</span> {tip.invalidation}
          </div>
          {tip.risks ? (
            <div>
              <span>Key Risk:</span> {tip.risks}
            </div>
          ) : null}
        </div>
      </div>

      {brief?.samanthaBriefing?.en ? (
        <div className="th-samantha-note">
          <div className="th-samantha-tag">
            <Mic size={13} aria-hidden />
            <span>
              Samantha → Dan{" "}
              {brief.samanthaBriefing.status === "spoken" && brief.samanthaBriefing.announcedAt
                ? `· Spoken ${formatUtcTime(brief.samanthaBriefing.announcedAt)}`
                : "· Queued for Mac Studio speakers"}
            </span>
          </div>
          <p>{brief.samanthaBriefing.en}</p>
        </div>
      ) : null}

      <footer className="th-tip-foot">
        <span>
          Engine: <strong>{tip.providerUsed}</strong> · <code>{tip.modelUsed}</code>
        </span>
        <span>
          Regime: <strong>{formatRegimeLabel(tip.marketRegime)}</strong> · Valid until{" "}
          {formatUtcTime(tip.expiresAt)}
        </span>
      </footer>
    </article>
  );
}

export function TradingTipsHistoryView({ initial }: { initial: TradingHistoryLoadResult }) {
  const [data, setData] = useState<TradingHistoryLoadResult>(initial);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<"tips" | "briefs">("tips");
  const [direction, setDirection] = useState<DirectionFilter>("ALL");
  const [outcome, setOutcome] = useState<OutcomeFilter>("ALL");
  const [provider, setProvider] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [samanthaLang, setSamanthaLang] = useState<"en" | "ro">("en");

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/trading-tips", { cache: "no-store" });
      if (res.ok) {
        const next = (await res.json()) as TradingHistoryLoadResult;
        setData((prev) => mergeRefreshedHistory(prev, next));
      }
    } catch {
      // Keep last known good snapshot on transient network hiccup
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const { payload } = data;
  const briefMap = useMemo(() => {
    const m = new Map<string, TradingBriefItem>();
    for (const b of payload.briefs) m.set(b.id, b);
    return m;
  }, [payload.briefs]);

  const providers = useMemo(() => {
    const set = new Set<string>();
    for (const tip of payload.tips) set.add(tip.providerUsed);
    return ["ALL", ...Array.from(set)];
  }, [payload.tips]);

  const filteredTips = useMemo(
    () => filterTradingTips(payload.tips, { direction, outcome, provider, query }),
    [payload.tips, direction, outcome, provider, query],
  );

  const hasActiveFilter =
    direction !== "ALL" || outcome !== "ALL" || provider !== "ALL" || Boolean(query.trim());

  const filteredBriefs = useMemo(
    () => filterBriefsWithMatchingSetups(payload.briefs, filteredTips, hasActiveFilter),
    [payload.briefs, filteredTips, hasActiveFilter],
  );

  const filterKey = [direction, outcome, provider, query].join("|");
  const pagedTips = usePaged(filteredTips, filterKey);
  const pagedBriefs = usePaged(filteredBriefs, filterKey);

  const summary = payload.summary;
  const scorecard = payload.scorecard;

  return (
    <section className="th-page">
      {/* Header */}
      <header className="th-hero">
        <div className="th-hero-copy">
          <div className="th-eyebrow">
            <span className={`th-pulse ${payload.briefs.length > 0 ? "is-live" : ""}`} aria-hidden />
            SEMEOS MAC STUDIO · 12H ABLITERATED AI DESK · SAMANTHA VOICE RELAY
          </div>
          <h1 className="th-title">
            Trading Tips <em>History</em>
          </h1>
          <p className="th-lead">
            Every 12-hour Venice.ai, Abliteration.ai &amp; Zmarty trading tip generated on the always-open Mac Studio,
            relayed aloud by Samantha to Dan, graded against 1-hour Binance Futures candles, and archived here in full.
          </p>
        </div>

        <div className="th-hero-actions">
          <button
            type="button"
            className="th-btn th-btn-primary"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "th-spin" : ""} aria-hidden />
            {refreshing ? "Syncing…" : "Refresh Feed"}
          </button>
          <button
            type="button"
            className="th-btn"
            onClick={() => window.print()}
          >
            <Printer size={14} aria-hidden />
            Print / Save PDF
          </button>
        </div>
      </header>

      {/* Sync provenance strip */}
      <div className="th-status-strip" role="status" aria-live="polite">
        <span>
          <Radio size={13} aria-hidden /> Source: <strong>{payload.source}</strong>
        </span>
        <span>
          <Clock size={13} aria-hidden /> Last published: <strong>{formatUtcTime(payload.updatedAt, { withYear: true, fallback: "Not synced yet" })}</strong>
        </span>
        <span>
          Cadence: <strong>Every {payload.scheduleHours}h</strong>
        </span>
        <span>
          Feed: <code>{data.feedSource}</code>
        </span>
        {data.error ? (
          <span className="th-status-warn">
            <AlertTriangle size={13} aria-hidden /> {data.error}
          </span>
        ) : null}
      </div>

      {/* KPI Strip */}
      <div className="th-kpi-grid">
        <div className="th-kpi-card">
          <div className="th-kpi-label">
            <Layers size={14} aria-hidden /> Total Tips Logged
          </div>
          <div className="th-kpi-value">{summary.totalTips}</div>
          <div className="th-kpi-sub">
            {summary.actionableTips} actionable LONG/SHORT across {summary.totalBriefs} brief
            {summary.totalBriefs === 1 ? "" : "s"}
          </div>
        </div>

        <div className="th-kpi-card">
          <div className="th-kpi-label">
            <Trophy size={14} aria-hidden /> 12h Simulated Win Rate
          </div>
          <div className="th-kpi-value">
            {summary.winRatePct !== null ? `${summary.winRatePct.toFixed(1)}%` : "Pending"}
          </div>
          <div className="th-kpi-sub">
            {summary.resolvedCount > 0
              ? `${summary.resolvedCount} resolved · ${summary.openCount} live open (1h Binance replay)`
              : `${summary.openCount} active · graded after 1h candle replay`}
          </div>
        </div>

        <div className="th-kpi-card">
          <div className="th-kpi-label">
            <Activity size={14} aria-hidden /> Simulated Total / Avg R
          </div>
          <div
            className={`th-kpi-value ${
              summary.resolvedCount > 0 ? (summary.totalR >= 0 ? "is-pos" : "is-neg") : ""
            }`}
          >
            {summary.resolvedCount > 0
              ? `${summary.totalR >= 0 ? "+" : ""}${summary.totalR.toFixed(2)}R`
              : "0.00R"}
          </div>
          <div className="th-kpi-sub">
            {summary.avgR !== null
              ? `Avg ${summary.avgR >= 0 ? "+" : ""}${summary.avgR.toFixed(2)}R per resolved tip`
              : "Conservative SL-first tie-breaking"}
          </div>
        </div>

        <div className="th-kpi-card">
          <div className="th-kpi-label">
            <Mic size={14} aria-hidden /> Samantha Voice Relays
          </div>
          <div className="th-kpi-value">{summary.samanthaSpokenCount}</div>
          <div className="th-kpi-sub">
            Spoken aloud on Mac Studio speakers &amp; stored in Samantha memory
          </div>
        </div>

        <div className="th-kpi-card">
          <div className="th-kpi-label">
            <Sparkles size={14} aria-hidden /> Lead AI Engine
          </div>
          <div className="th-kpi-value th-kpi-sm">{summary.bestProvider ?? "Venice.ai"}</div>
          <div className="th-kpi-sub">
            Venice.ai Direct · Abliteration.ai · Local Mac Studio
          </div>
        </div>
      </div>

      {/* Model Leaderboard */}
      {scorecard && scorecard.byProvider.length > 0 ? (
        <section className="th-panel">
          <div className="th-panel-head">
            <div>
              <div className="th-panel-eyebrow">SIMULATED · 1H BINANCE FUTURES CANDLE REPLAY · SL-FIRST TIE-BREAK</div>
              <h2>AI Model Leaderboard</h2>
            </div>
            <span className="th-time">Evaluated {formatUtcTime(scorecard.evaluatedAt)}</span>
          </div>
          <div className="th-table-wrap" role="region" aria-label="AI model leaderboard table" tabIndex={0}>
            <table className="th-table">
              <thead>
                <tr>
                  <th>Provider / Model</th>
                  <th>Setups</th>
                  <th>Resolved</th>
                  <th>TP2 / TP1 / SL</th>
                  <th>Win Rate</th>
                  <th>Avg R</th>
                  <th>Total R</th>
                </tr>
              </thead>
              <tbody>
                {scorecard.byProvider.map((row) => (
                  <tr key={`${row.providerUsed}:${row.modelUsed}`}>
                    <td>
                      <strong>{row.providerUsed}</strong>
                      <div className="th-sub-code">{row.modelUsed}</div>
                    </td>
                    <td>{row.totalSetups}</td>
                    <td>
                      {row.resolvedCount} <span className="th-muted">({row.openCount} open)</span>
                    </td>
                    <td>
                      <span className="is-pos">{row.tp2Hits}</span> /{" "}
                      <span className="is-pos">{row.tp1Hits}</span> /{" "}
                      <span className="is-neg">{row.slHits}</span>
                    </td>
                    <td>
                      {row.winRatePct !== null ? (
                        <div className="th-bar-cell">
                          <span>{row.winRatePct.toFixed(1)}%</span>
                          <div className="th-bar-track" aria-hidden>
                            <div
                              className="th-bar-fill"
                              style={{ width: `${Math.min(100, Math.max(0, row.winRatePct))}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="th-muted">Pending</span>
                      )}
                    </td>
                    <td>{row.avgR !== null ? `${row.avgR >= 0 ? "+" : ""}${row.avgR.toFixed(2)}R` : "—"}</td>
                    <td className={row.totalR >= 0 ? "is-pos" : "is-neg"}>
                      <strong>
                        {row.totalR >= 0 ? "+" : ""}
                        {row.totalR.toFixed(2)}R
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Controls & Filters */}
      <section className="th-controls" aria-label="Filter trading tips history">
        <div className="th-control-group" role="group" aria-label="History view mode">
          <button
            type="button"
            aria-pressed={viewMode === "tips"}
            className={`th-chip ${viewMode === "tips" ? "is-active" : ""}`}
            onClick={() => setViewMode("tips")}
          >
            All Tips Print Feed ({filteredTips.length})
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "briefs"}
            className={`th-chip ${viewMode === "briefs" ? "is-active" : ""}`}
            onClick={() => setViewMode("briefs")}
          >
            By 12h Brief ({filteredBriefs.length})
          </button>
        </div>

        <div className="th-control-group" role="group" aria-label="Direction filter">
          {(["ALL", "LONG", "SHORT", "WAIT"] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              aria-pressed={direction === dir}
              className={`th-chip ${direction === dir ? "is-active" : ""}`}
              onClick={() => setDirection(dir)}
            >
              {dir === "ALL" ? "All Sides" : dir}
            </button>
          ))}
        </div>

        <div className="th-control-group" role="group" aria-label="Outcome filter">
          {(
            [
              ["ALL", "All Outcomes"],
              ["WIN", "Wins"],
              ["LOSS", "Losses"],
              ["OPEN", "Open"],
              ["UNGRADED", "Pending"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              aria-pressed={outcome === val}
              className={`th-chip ${outcome === val ? "is-active" : ""}`}
              onClick={() => setOutcome(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="th-control-inputs">
          <label className="th-search">
            <Search size={14} aria-hidden />
            <span className="sr-only">Search symbol, model, or thesis</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search BTC, SOL, Venice, thesis…"
            />
          </label>
          <label className="th-select-wrap">
            <span className="sr-only">Filter by AI provider</span>
            <select value={provider} onChange={(e) => setProvider(e.target.value)}>
              {providers.map((p) => (
                <option key={p} value={p}>
                  {p === "ALL" ? "All AI Engines" : p}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Main Content */}
      {payload.briefs.length === 0 ? (
        <section className="th-empty">
          <ShieldCheck size={28} aria-hidden />
          <h2>Waiting for the first SemeOS Trading Commander brief</h2>
          <p>
            As soon as SemeOS on Dan&apos;s Mac Studio generates a 12-hour Venice.ai / Abliteration.ai trading brief,
            Samantha will announce the tips aloud to Dan and publish the full history right here automatically.
          </p>
        </section>
      ) : viewMode === "tips" ? (
        filteredTips.length === 0 ? (
          <section className="th-empty">
            <h2>No tips match the current filters</h2>
            <p>Reset the side, outcome, model, or search filters to view all {payload.tips.length} logged tips.</p>
            <button
              type="button"
              className="th-btn"
              onClick={() => {
                setDirection("ALL");
                setOutcome("ALL");
                setProvider("ALL");
                setQuery("");
              }}
            >
              Reset Filters
            </button>
          </section>
        ) : (
          <div className="th-tips-list">
            {pagedTips.visible.map((tip) => (
              <TipCard key={tip.id} tip={tip} brief={briefMap.get(tip.briefId)} />
            ))}
            <ShowMore {...pagedTips} />
          </div>
        )
      ) : (
        <div className="th-briefs-list">
          {pagedBriefs.visible.map((brief) => (
            <article key={brief.id} className="th-brief-card">
              <header className="th-brief-head">
                <div>
                  <div className="th-panel-eyebrow">
                    {formatUtcTime(brief.generatedAt, { withYear: true })} · {brief.providerUsed} ({brief.modelUsed})
                  </div>
                  <h2>{brief.headline}</h2>
                </div>
                <span className="th-regime-badge">{formatRegimeLabel(brief.marketRegime)}</span>
              </header>

              <div className="th-brief-grid">
                <div className="th-callout">
                  <span>Macro &amp; Derivatives</span>
                  <p>{brief.macroSummary}</p>
                </div>
                <div className="th-callout">
                  <span>Zmarty Intelligence</span>
                  <p>{brief.zmartySynthesis}</p>
                </div>
              </div>

              {brief.samanthaBriefing?.en ? (
                <div className="th-samantha-note is-brief">
                  <div className="th-samantha-bar">
                    <div className="th-samantha-tag">
                      <Mic size={14} aria-hidden />
                      <span>
                        Samantha Spoken Briefing to Dan{" "}
                        {brief.samanthaBriefing.status === "spoken" && brief.samanthaBriefing.announcedAt
                          ? `· Delivered ${formatUtcTime(brief.samanthaBriefing.announcedAt, { withYear: true })}`
                          : "· Queued on Mac Studio"}
                      </span>
                    </div>
                    <div className="th-lang-switch">
                      <button
                        type="button"
                        aria-pressed={samanthaLang === "en"}
                        className={`th-chip th-chip-xs ${samanthaLang === "en" ? "is-active" : ""}`}
                        onClick={() => setSamanthaLang("en")}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        aria-pressed={samanthaLang === "ro"}
                        className={`th-chip th-chip-xs ${samanthaLang === "ro" ? "is-active" : ""}`}
                        onClick={() => setSamanthaLang("ro")}
                      >
                        RO
                      </button>
                    </div>
                  </div>
                  {samanthaLang === "ro" && brief.samanthaBriefing.ro
                    ? <p lang="ro">{brief.samanthaBriefing.ro}</p>
                    : <p>{brief.samanthaBriefing.en}</p>}
                </div>
              ) : null}

              <div className="th-tips-list is-nested">
                {brief.setups.map((tip) => (
                  <TipCard key={tip.id} tip={tip} />
                ))}
              </div>

              {brief.avoidList.length > 0 ? (
                <div className="th-avoid-box">
                  <strong>Avoid / Low Edge:</strong>{" "}
                  {brief.avoidList.map((a) => `${a.symbol} (${a.reason})`).join(" · ")}
                </div>
              ) : null}

              {brief.next12hChecklist.length > 0 ? (
                <ul className="th-checklist">
                  {brief.next12hChecklist.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
          <ShowMore {...pagedBriefs} />
        </div>
      )}

      <footer className="th-disclaimer">
        Results are simulated: each tip is replayed against past 1-hour candles. They are not real trades or real
        profit, and nothing here is financial advice. Advisory intelligence archive published from Dan&apos;s Mac Studio (SemeOS Trading Commander). Real-money execution
        remains operator-controlled; no paper-trading feeds or private credentials are ever published here.
      </footer>
    </section>
  );
}
