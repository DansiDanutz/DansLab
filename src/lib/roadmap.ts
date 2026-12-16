import { feedTimeout } from "./feed-timeout";

// The OpenPoker roadmap another server publishes every morning. The page is also rendered while
// the site is being built, so nothing in this file may throw on a feed with an unexpected shape.

export const ROADMAP_SOURCE = "https://openplayers.live/roadmap.json";
export const ROADMAP_REFRESH_SECONDS = 300;

export type RoadmapFocus = Readonly<{ label: string; detail: string; url: string | null }>;
export type RoadmapPull = Readonly<{
  number: number;
  title: string;
  author: string;
  url: string | null;
  mergedAt: string | null;
  ageDays: number | null;
  isDraft: boolean;
}>;
export type RoadmapSubmission = Readonly<{ pluginId: string | null; nick: string | null; createdAt: string }>;
/** A total the feed did not give is null: shown as unknown, never as zero. */
export type RoadmapTotals = Readonly<{
  shippedWeek: number | null;
  shippedDay: number | null;
  awaitingReview: number | null;
  drafts: number | null;
  submissions: number | null;
}>;
export type Roadmap = Readonly<{
  generatedAt: string;
  totals: RoadmapTotals;
  shipped: readonly RoadmapPull[];
  awaiting: readonly RoadmapPull[];
  submissions: readonly RoadmapSubmission[];
  focus: readonly RoadmapFocus[];
  errors: readonly string[];
}>;

type Fields = Record<string, unknown>;
const isRecord = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const textOrNull = (value: unknown): string | null => (typeof value === "string" && value ? value : null);
const numberOrNull = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const dateOrNull = (value: unknown): string | null => (typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null);
const httpsOrNull = (value: unknown): string | null => (typeof value === "string" && value.startsWith("https://") ? value : null);

function listOf<T>(value: unknown, parse: (entry: Fields) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).flatMap((entry) => {
    const parsed = parse(entry);
    return parsed === null ? [] : [parsed];
  });
}

function parsePull(entry: Fields): RoadmapPull | null {
  const number = numberOrNull(entry.number);
  const title = textOrNull(entry.title);
  if (number === null || title === null) return null;
  return {
    number,
    title,
    author: textOrNull(entry.author) ?? "",
    url: httpsOrNull(entry.url),
    mergedAt: dateOrNull(entry.merged_at),
    ageDays: numberOrNull(entry.age_days),
    isDraft: entry.draft === true,
  };
}

function parseFocus(entry: Fields): RoadmapFocus | null {
  const label = textOrNull(entry.label);
  return label === null ? null : { label, detail: textOrNull(entry.detail) ?? "", url: httpsOrNull(entry.url) };
}

function parseSubmission(entry: Fields): RoadmapSubmission | null {
  const createdAt = dateOrNull(entry.created_at);
  return createdAt === null ? null : { pluginId: textOrNull(entry.plugin_id), nick: textOrNull(entry.nick), createdAt };
}

export function parseRoadmap(raw: unknown): Roadmap | null {
  if (!isRecord(raw) || !isRecord(raw.totals)) return null;
  const generatedAt = dateOrNull(raw.generated_at);
  if (generatedAt === null) return null;
  const { totals } = raw;
  return {
    generatedAt,
    totals: {
      shippedWeek: numberOrNull(totals.shipped_7d),
      shippedDay: numberOrNull(totals.shipped_24h),
      awaitingReview: numberOrNull(totals.awaiting_review),
      drafts: numberOrNull(totals.drafts),
      submissions: numberOrNull(totals.pending_contributor_submissions),
    },
    shipped: listOf(raw.shipped, parsePull),
    awaiting: listOf(raw.awaiting, parsePull),
    submissions: listOf(raw.pending_submissions, parseSubmission),
    focus: listOf(raw.focus, parseFocus),
    errors: Array.isArray(raw.errors) ? raw.errors.filter((error): error is string => typeof error === "string") : [],
  };
}

type RoadmapFetcher = (url: string, init?: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

/** Null when the feed is down, slow or not a roadmap; the page then says it is not published. */
export async function fetchRoadmap(fetchImpl: RoadmapFetcher = fetch): Promise<Roadmap | null> {
  try {
    const response = await fetchImpl(ROADMAP_SOURCE, { next: { revalidate: ROADMAP_REFRESH_SECONDS }, signal: feedTimeout() });
    if (!response.ok) {
      console.error(`OpenPoker roadmap returned ${response.status}`);
      return null;
    }
    const roadmap = parseRoadmap(await response.json());
    if (!roadmap) console.error("OpenPoker roadmap has an unexpected shape");
    return roadmap;
  } catch (error) {
    console.error("OpenPoker roadmap could not be read", error);
    return null;
  }
}
