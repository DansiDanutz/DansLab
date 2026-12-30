import { pageMetadata } from "@/lib/page-metadata";
import { fetchRoadmap, ROADMAP_SOURCE, type RoadmapPull } from "@/lib/roadmap";

export const metadata = pageMetadata({
  path: "/OpenPoker-roadmap",
  title: "OpenPoker Roadmap",
  description:
    "The daily OpenPoker delivery report: what shipped, what is waiting for review and what to do next.",
});

// Rebuilt every five minutes rather than per visit: streaming this page made React fail to
// hydrate some first loads, and the roadmap only changes once a day.
export const revalidate = 300;

const REPO_URL = "https://github.com/OpenPoker4all/OpenPoker";
const UNKNOWN = "–";

function relative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function Stat({ label, value, hint }: { label: string; value: number | string; hint: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs text-zinc-400">{hint}</p>
    </div>
  );
}

/** A link when the feed gave a safe address, otherwise the same text. */
function FeedLink({ url, className, children }: { url: string | null; className: string; children: React.ReactNode }) {
  if (!url) return <span className={className}>{children}</span>;
  return <a href={url} target="_blank" rel="noreferrer" className={className}>{children}</a>;
}

function pullAge(pr: RoadmapPull, isShipped: boolean): string {
  if (isShipped && pr.mergedAt) return relative(pr.mergedAt);
  return pr.isDraft ? "draft" : `${pr.ageDays ?? UNKNOWN}d open`;
}

function PullRow({ pr, isShipped = false }: { pr: RoadmapPull; isShipped?: boolean }) {
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/5 py-3 last:border-0">
      <FeedLink url={pr.url} className="inline-block py-1 font-mono text-xs text-emerald-300/80 hover:text-emerald-200">
        #{pr.number}
      </FeedLink>
      <FeedLink url={pr.url} className="flex-1 py-0.5 text-sm text-zinc-200 hover:text-white">
        {pr.title}
      </FeedLink>
      <span className="text-xs text-zinc-400">{pr.author}</span>
      <span className="font-mono text-[11px] text-zinc-400">{pullAge(pr, isShipped)}</span>
    </li>
  );
}

export default async function OpenPokerRoadmapPage() {
  const roadmap = await fetchRoadmap();

  return (
    <div className="min-h-screen bg-[#05070a] text-zinc-100">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400/80">
          OpenPoker // roadmap
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              What shipped, what is waiting.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Regenerated every morning at 06:00 UTC by Hermes from the live repository: merged
              work, open reviews and contributor submissions. This page reads the published
              roadmap and never stores a copy of its own.
            </p>
          </div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300 hover:border-emerald-400/50 hover:text-white"
          >
            Open repository
          </a>
        </div>

        {!roadmap ? (
          <div className="mt-12 rounded-xl border border-amber-400/25 bg-amber-400/5 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">
              Roadmap not published yet
            </p>
            <p className="mt-2 text-sm text-zinc-300">
              Hermes has not written today&apos;s roadmap yet, or the endpoint is unreachable. It
              retries every five minutes; the source is{" "}
              <a className="text-emerald-300 hover:text-emerald-200" href={ROADMAP_SOURCE}>
                {ROADMAP_SOURCE}
              </a>
              .
            </p>
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat
                label="Shipped 24h"
                value={roadmap.totals.shippedDay ?? UNKNOWN}
                hint={`${roadmap.totals.shippedWeek ?? UNKNOWN} merged this week`}
              />
              <Stat
                label="Awaiting review"
                value={roadmap.totals.awaitingReview ?? UNKNOWN}
                hint={`${roadmap.totals.drafts ?? UNKNOWN} drafts in progress`}
              />
              <Stat
                label="Contributor queue"
                value={roadmap.totals.submissions ?? UNKNOWN}
                hint="plugin submissions pending"
              />
              <Stat label="Updated" value={relative(roadmap.generatedAt)} hint="Hermes daily routine" />
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
              <section className="rounded-xl border border-white/10 bg-white/2 p-5">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  Today
                </h2>
                {roadmap.focus.length === 0 ? (
                  <p className="mt-3 text-sm text-zinc-400">
                    Nothing is waiting for review. Pick the next item from the repository backlog.
                  </p>
                ) : (
                  <ol className="mt-3 space-y-3">
                    {roadmap.focus.map((item) => (
                      <li key={item.label} className="rounded-lg border border-emerald-400/15 bg-emerald-400/4 p-3">
                        <FeedLink
                          url={item.url}
                          className="inline-block py-0.5 text-sm font-medium text-emerald-200 hover:text-emerald-100"
                        >
                          {item.label}
                        </FeedLink>
                        <p className="mt-1 text-xs text-zinc-400">{item.detail}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section className="rounded-xl border border-white/10 bg-white/2 p-5">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  Awaiting approval
                </h2>
                <ul className="mt-2">
                  {roadmap.awaiting.length === 0 ? (
                    <li className="py-3 text-sm text-zinc-400">No open pull requests.</li>
                  ) : (
                    roadmap.awaiting.map((pr) => <PullRow key={pr.number} pr={pr} />)
                  )}
                </ul>
                {roadmap.submissions.length > 0 && (
                  <div className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber-300">
                      Contributor submissions
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                      {roadmap.submissions.slice(0, 5).map((submission) => (
                        <li key={`${submission.pluginId}-${submission.createdAt}`}>
                          {submission.pluginId ?? "plugin"} · {submission.nick ?? "unknown"} ·{" "}
                          {submission.createdAt.slice(0, 10)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>

            <section className="mt-6 rounded-xl border border-white/10 bg-white/2 p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  Shipped this week
                </h2>
                <span className="text-xs text-zinc-400">{roadmap.totals.shippedWeek ?? UNKNOWN} merged</span>
              </div>
              <ul className="mt-2">
                {roadmap.shipped.slice(0, 24).map((pr) => (
                  <PullRow key={pr.number} pr={pr} isShipped />
                ))}
              </ul>
            </section>

            {roadmap.errors.length > 0 && (
              <p className="mt-6 font-mono text-xs text-amber-400/80">
                Partial data: {roadmap.errors.join(" · ")}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
