import { ArrowDownRight, ArrowUpRight, Mic, PauseCircle } from "lucide-react";
import {
  formatOutcomeBadge,
  formatRegimeLabel,
  formatTipPrice,
  type TradingBriefItem,
  type TradingTipItem,
} from "@/lib/trading-tips-history";
import { formatUtcTime } from "@/lib/utc-time";

export type BriefingLang = "en" | "ro";

function directionClass(dir: TradingTipItem["direction"]): string {
  if (dir === "LONG") return "is-long";
  if (dir === "SHORT") return "is-short";
  return "is-wait";
}

export function TipCard({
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

interface BriefCardProps {
  brief: TradingBriefItem;
  lang: BriefingLang;
  onLang: (lang: BriefingLang) => void;
}

export function BriefCard({ brief, lang, onLang }: BriefCardProps) {
  return (
    <article className="th-brief-card">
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
                aria-pressed={lang === "en"}
                className={`th-chip th-chip-xs ${lang === "en" ? "is-active" : ""}`}
                onClick={() => onLang("en")}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={lang === "ro"}
                className={`th-chip th-chip-xs ${lang === "ro" ? "is-active" : ""}`}
                onClick={() => onLang("ro")}
              >
                RO
              </button>
            </div>
          </div>
          {lang === "ro" && brief.samanthaBriefing.ro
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
  );
}
