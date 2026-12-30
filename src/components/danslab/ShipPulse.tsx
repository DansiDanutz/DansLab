import { FEED_PATH } from "@/lib/site";
import type { CSSProperties } from "react";
import Link from "next/link";

import { SectionLabel } from "@/components/danslab/atoms";
import {
  SHIP_OWNER,
  SHIP_WINDOW_DAYS,
  formatShipDay,
  formatShipWeekday,
  groupByDay,
  shortRepo,
  type ShipDay,
  type ShipItem,
  type ShipLog,
  type ShipLogResult,
  type ShipRelease,
  type ShipRepoCount,
} from "@/lib/shiplog";
import "@/styles/shipped.css";

const PULSE_LATEST_COUNT = 5;
const SOURCE_NOTE = "Updated hourly from GitHub · public repos only";
const GITHUB_PROFILE_URL = `https://github.com/${SHIP_OWNER}`;

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function timeOfDay(iso: string): string {
  return iso.slice(11, 16);
}

// ────────────────────────────────────────────
// Building blocks
// ────────────────────────────────────────────

export function ShipHeadline({ log }: { log: ShipLog }) {
  return (
    <div className="ship-headline">
      <span className="ship-headline-num">
        {log.total}
        {log.truncated ? <span className="ship-headline-plus">+</span> : null}
      </span>
      <span className="ship-headline-label">
        pull requests merged in the last {SHIP_WINDOW_DAYS} days
        <span className="ship-headline-sub">across {plural(log.repos.length, "public repo")}</span>
      </span>
    </div>
  );
}

export function ShipStrip({ days }: { days: readonly ShipDay[] }) {
  const peak = Math.max(1, ...days.map((day) => day.count));
  return (
    <ol className="ship-strip" aria-label={`Merged pull requests per day, last ${SHIP_WINDOW_DAYS} days`}>
      {days.map((day) => (
        <li
          key={day.date}
          className={day.count === 0 ? "ship-strip-day ship-strip-empty" : "ship-strip-day"}
          style={{ "--ship-h": `${Math.round((day.count / peak) * 100)}%` } as CSSProperties}
        >
          <span className="ship-strip-count">{day.count}</span>
          <span className="ship-strip-bar" aria-hidden="true" />
          <time className="ship-strip-label" dateTime={day.date} title={formatShipDay(day.date)}>
            {formatShipWeekday(day.date)}
          </time>
          <span className="ship-sr">{`${formatShipDay(day.date)}: ${plural(day.count, "merge")}`}</span>
        </li>
      ))}
    </ol>
  );
}

function ShipItemRow({ item, showDate = false }: { item: ShipItem; showDate?: boolean }) {
  return (
    <li className="ship-item">
      <span className="ship-item-meta">
        <span className="ship-item-repo">{shortRepo(item.repo)}</span>
        <time dateTime={item.mergedAt}>
          {showDate ? `${formatShipDay(item.mergedAt.slice(0, 10))} · ` : ""}
          {timeOfDay(item.mergedAt)} UTC
        </time>
      </span>
      <a className="ship-item-title" href={item.url} target="_blank" rel="noopener noreferrer">
        {item.title} <span className="ship-item-num">#{item.number}</span>
      </a>
    </li>
  );
}

export function ShipLatest({ items, limit = PULSE_LATEST_COUNT }: { items: readonly ShipItem[]; limit?: number }) {
  if (items.length === 0) return <p className="ship-empty">Nothing merged this week yet.</p>;
  return (
    <ul className="ship-list">
      {items.slice(0, limit).map((item) => (
        <ShipItemRow key={item.url} item={item} showDate />
      ))}
    </ul>
  );
}

export function ShipLeaderboard({ repos }: { repos: readonly ShipRepoCount[] }) {
  const peak = Math.max(1, ...repos.map((entry) => entry.count));
  return (
    <ol className="ship-board">
      {repos.map((entry) => (
        <li key={entry.repo} className="ship-board-row">
          <a href={`https://github.com/${entry.repo}`} target="_blank" rel="noopener noreferrer">
            {shortRepo(entry.repo)}
          </a>
          <span className="ship-board-track" aria-hidden="true">
            <span className="ship-board-fill" style={{ width: `${Math.round((entry.count / peak) * 100)}%` }} />
          </span>
          <span className="ship-board-count">{plural(entry.count, "PR")}</span>
        </li>
      ))}
    </ol>
  );
}

export function ShipFeed({ items }: { items: readonly ShipItem[] }) {
  if (items.length === 0) return <p className="ship-empty">Nothing merged this week yet.</p>;
  return (
    <div className="ship-feed">
      {groupByDay(items).map((group) => (
        <section key={group.date} className="ship-feed-day" aria-labelledby={`ship-day-${group.date}`}>
          <h3 id={`ship-day-${group.date}`}>
            <time dateTime={group.date}>{formatShipDay(group.date)}</time>
            <span className="ship-feed-count">{plural(group.items.length, "merge")}</span>
          </h3>
          <ul className="ship-list">
            {group.items.map((item) => (
              <ShipItemRow key={item.url} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ShipReleases({ releases }: { releases: readonly ShipRelease[] }) {
  if (releases.length === 0) return null;
  return (
    <ul className="ship-releases">
      {releases.map((release) => (
        <li key={release.url}>
          <a href={release.url} target="_blank" rel="noopener noreferrer">
            <span className="ship-item-repo">{shortRepo(release.repo)}</span> {release.name}
          </a>
          <time dateTime={release.publishedAt}>{formatShipDay(release.publishedAt.slice(0, 10))}</time>
        </li>
      ))}
    </ul>
  );
}

export function ShipUnavailable() {
  return (
    <div className="ship-unavailable" role="status">
      <p>The ship feed is unavailable right now. GitHub did not answer; it will retry within the hour.</p>
      <a href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer">
        See the work on GitHub →
      </a>
    </div>
  );
}

function ShipSourceNote() {
  return <p className="ship-note">{SOURCE_NOTE}</p>;
}

// ────────────────────────────────────────────
// Home page section
// ────────────────────────────────────────────

export function ShipPulseView({ log }: { log: ShipLogResult }) {
  return (
    <section className="ship-pulse" aria-labelledby="ship-pulse-title">
      <SectionLabel n={5} title="SHIPPED // THIS WEEK" />
      <h2 id="ship-pulse-title" className="ship-title">
        The lab <em>ships</em>, every day.
      </h2>
      {log.status === "ok" ? (
        <div className="ship-pulse-grid">
          <div className="ship-pulse-stats">
            <ShipHeadline log={log} />
            <ShipStrip days={log.days} />
          </div>
          <div className="ship-pulse-latest">
            <h3 className="ship-subhead">Latest merges</h3>
            <ShipLatest items={log.items} />
          </div>
        </div>
      ) : (
        <ShipUnavailable />
      )}
      <div className="ship-pulse-foot">
        <ShipSourceNote />
        <Link className="ship-more" href="/shipped">
          See everything shipped →
        </Link>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────
// /shipped page body
// ────────────────────────────────────────────

export function ShippedView({ log }: { log: ShipLogResult }) {
  return (
    <div className="ship-page">
      <header className="contact-hero">
        <SectionLabel n={8} title="SHIPPED // LAST 7 DAYS" />
        <h1>
          What the lab <em>shipped</em> this week.
        </h1>
        <p>
          Every pull request merged across Dan&apos;s public repositories in the last {SHIP_WINDOW_DAYS} days, pulled
          straight from GitHub. Nobody updates this page by hand.
          Follow along in a feed reader with the <a href={FEED_PATH}>RSS feed</a>.
        </p>
        <ShipSourceNote />
      </header>
      {log.status === "ok" ? <ShippedBody log={log} /> : <ShipUnavailable />}
    </div>
  );
}

function ShippedBody({ log }: { log: ShipLog }) {
  return (
    <>
      <div className="ship-page-top">
        <div className="ship-panel">
          <ShipHeadline log={log} />
          <ShipStrip days={log.days} />
        </div>
        <div className="ship-panel">
          <h2 className="ship-subhead">Leaderboard</h2>
          <ShipLeaderboard repos={log.repos} />
          {log.releases.length > 0 ? (
            <>
              <h2 className="ship-subhead">Releases</h2>
              <ShipReleases releases={log.releases} />
            </>
          ) : null}
        </div>
      </div>
      <h2 className="ship-subhead ship-feed-head">Merged, newest first</h2>
      <ShipFeed items={log.items} />
    </>
  );
}
