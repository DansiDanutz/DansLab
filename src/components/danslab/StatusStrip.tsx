import type { CSSProperties } from "react";
import { productHref, productWithPage } from "@/lib/product-pages";
import {
  STATE_LABEL,
  formatMs,
  formatUtcTime,
  getStatusReport,
  summaryLine,
  type CheckState,
  type ProductStatus,
  type StatusReport,
  type StatusTotals,
} from "@/lib/status";
import "@/styles/status.css";

const STATUS_PATH = "/status";

export function overallState(totals: StatusTotals): CheckState | "unknown" {
  if (totals.total === 0) return "unknown";
  if (totals.down > 0) return "down";
  if (totals.degraded > 0) return "degraded";
  return "up";
}

function StateDot({ state, pulse = false }: { state: CheckState | "unknown"; pulse?: boolean }) {
  const className = `status-dot status-dot--${state}${pulse ? " status-dot--pulse" : ""}`;
  return <span className={className} aria-hidden="true" />;
}

function issuesText(totals: StatusTotals): string {
  const parts = [
    totals.degraded ? `${totals.degraded} slow` : "",
    totals.down ? `${totals.down} down` : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

// ─── Home page strip ──────────────────────────────────────────

function stripText(totals: StatusTotals): string {
  if (totals.total === 0) return "Live status checks are unavailable right now";
  const issues = issuesText(totals);
  const median = totals.medianMs === null ? "" : ` · median ${formatMs(totals.medianMs)}`;
  return `${totals.up}/${totals.total} products live${issues ? ` · ${issues}` : ""}${median}`;
}

export function StatusStripView({ report }: { report: StatusReport }) {
  const { totals, products } = report;
  return (
    <a className="status-strip" href={STATUS_PATH} data-state={overallState(totals)}>
      <StateDot state={overallState(totals)} pulse={totals.total > 0} />
      <span className="status-strip-text">{stripText(totals)}</span>
      {products.length > 0 && (
        <span className="status-strip-dots">
          {products.map((product) => (
            <span
              key={product.id}
              className={`status-dot status-dot--sm status-dot--${product.state}`}
              title={`${product.name}: ${STATE_LABEL[product.state]}`}
            />
          ))}
        </span>
      )}
      <span className="status-strip-cta">Status →</span>
    </a>
  );
}

/** Home page band. Server component; never throws (getStatusReport handles failures). */
export async function StatusStrip() {
  return <StatusStripView report={await getStatusReport()} />;
}

// ─── /status board ────────────────────────────────────────────

function summaryMeta(report: StatusReport): string {
  const parts = [
    issuesText(report.totals),
    report.totals.medianMs === null ? "" : `median ${formatMs(report.totals.medianMs)}`,
    `Last checked ${formatUtcTime(report.checkedAt)}`,
  ].filter(Boolean);
  return parts.join(" · ");
}

function StatusCard({ product }: { product: ProductStatus }) {
  const accent = { "--status-accent": product.color } as CSSProperties;
  // A product whose page has no button to it is not linked from here either.
  const internal = productWithPage(product.id)?.page.cta === null;
  const href = internal ? productHref(product.id) : product.href;
  const external = !product.onSite && !internal;
  return (
    <li className="status-card" data-state={product.state} style={accent}>
      <div className="status-card-head">
        <StateDot state={product.state} />
        <span className="status-card-state">{STATE_LABEL[product.state]}</span>
      </div>
      <h2 className="status-card-name">
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {product.name}
        </a>
      </h2>
      <dl className="status-card-facts">
        <div>
          <dt>Response</dt>
          <dd>{product.onSite ? "This site" : formatMs(product.ms)}</dd>
        </div>
        <div>
          <dt>HTTP</dt>
          <dd>{product.httpStatus ?? "—"}</dd>
        </div>
      </dl>
      <p className="status-card-reason">{product.reason}</p>
    </li>
  );
}

export function StatusBoard({ report }: { report: StatusReport }) {
  const state = overallState(report.totals);
  return (
    <section className="status-board" aria-label="Product status">
      <div className="status-summary" data-state={state}>
        <StateDot state={state} pulse={report.totals.total > 0} />
        <div>
          <p className="status-summary-line">{summaryLine(report.totals)}</p>
          <p className="status-summary-meta">{summaryMeta(report)}</p>
        </div>
      </div>
      {report.products.length === 0 ? (
        <p className="status-empty">The checks could not run this time. They try again within five minutes.</p>
      ) : (
        <ul className="status-grid">
          {report.products.map((product) => (
            <StatusCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
}
