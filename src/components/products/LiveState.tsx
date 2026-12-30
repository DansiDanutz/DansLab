import { STATE_LABEL, formatUtcTime, type ProductStatus } from "@/lib/status";
import "@/styles/status.css";

/** What the last status check found. Renders nothing when there is no check to report. */
export function LiveState({ status }: { status: ProductStatus | undefined }) {
  if (!status) return null;
  const text = status.onSite ? "Part of this site" : `${STATE_LABEL[status.state]} at ${formatUtcTime(status.checkedAt)}`;
  return (
    <a className="pp-live" href="/status">
      <span className={`status-dot status-dot--sm status-dot--${status.state}`} aria-hidden="true" />
      {text}
    </a>
  );
}
