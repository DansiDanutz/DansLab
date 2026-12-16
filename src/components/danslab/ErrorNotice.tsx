type ErrorNoticeProps = Readonly<{ digest?: string; onRetry: () => void }>;

/** Shared by the page-level and the last-resort error pages. Never shows the error text itself. */
export function ErrorNotice({ digest, onRetry }: ErrorNoticeProps) {
  return (
    <section style={{ padding: "140px 0 160px", position: "relative", zIndex: 1 }}>
      <h1 className="dl-hero-title" style={{ maxWidth: 720 }}>
        Something <em style={{ color: "var(--dl-accent-hot)", fontStyle: "italic" }}>broke</em> on this page.
      </h1>
      <p style={{ marginTop: 18, maxWidth: 460, color: "var(--ink-dim)", lineHeight: 1.6 }}>
        It is on our side, not yours. Try again, or go back to the home page.
      </p>
      <div style={{ marginTop: 32, display: "flex", gap: 14, flexWrap: "wrap" }}>
        <button type="button" className="dl-btn-primary" onClick={onRetry}>Try again</button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load on purpose: the app may be in a broken state */}
        <a href="/" className="dl-btn-ghost">Back to home</a>
      </div>
      {digest ? (
        <p style={{ marginTop: 28, color: "var(--ink-mute)", fontFamily: "var(--mono)", fontSize: 12 }}>
          Reference {digest}
        </p>
      ) : null}
    </section>
  );
}
