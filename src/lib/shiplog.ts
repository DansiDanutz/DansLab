// Ship log: pull requests merged in the last 7 days across Dan's public GitHub repos.
// Server-only: it reads GITHUB_TOKEN from the environment, so import it only from server
// components or route handlers. Every failure is logged and turned into an "unavailable"
// value the UI can render; nothing here throws into a page.

import { feedTimeout } from "./feed-timeout";

export const SHIP_OWNER = "DansiDanutz";
// Every account whose public repos count as the lab's work: Dan's own, plus the OpenPoker4all
// organisation that holds OpenPoker (the code behind OpenPlayers.live).
export const SHIP_OWNERS: readonly string[] = [SHIP_OWNER, "OpenPoker4all"];
export const SHIP_WINDOW_DAYS = 7;
export const SHIP_REFRESH_SECONDS = 3600;

const API_ROOT = "https://api.github.com";
const PER_PAGE = 100;
const MAX_SEARCH_PAGES = 3;
const MAX_RELEASE_REPOS = 5;
const DAY_MS = 86_400_000;

export type ShipItem = Readonly<{
  repo: string; // "Owner/Name"
  title: string;
  number: number;
  url: string;
  mergedAt: string; // ISO timestamp
}>;

export type ShipRepoCount = Readonly<{ repo: string; count: number }>;
export type ShipDay = Readonly<{ date: string; count: number }>; // date = YYYY-MM-DD (UTC)
export type ShipDayGroup = Readonly<{ date: string; items: readonly ShipItem[] }>;

export type ShipRelease = Readonly<{
  repo: string;
  tag: string;
  name: string;
  url: string;
  publishedAt: string;
}>;

export type ShipLog = Readonly<{
  status: "ok";
  total: number;
  truncated: boolean;
  repos: readonly ShipRepoCount[];
  days: readonly ShipDay[];
  items: readonly ShipItem[];
  releases: readonly ShipRelease[];
}>;

export type ShipLogUnavailable = Readonly<{ status: "unavailable"; reason: string }>;
export type ShipLogResult = ShipLog | ShipLogUnavailable;

type Fetcher = (url: string, init?: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

export type FetchShipLogOptions = Readonly<{
  fetchImpl?: Fetcher;
  now?: Date;
  token?: string;
}>;

// ────────────────────────────────────────────
// Pure helpers
// ────────────────────────────────────────────

export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// The last `SHIP_WINDOW_DAYS` UTC days, oldest first, ending today.
export function windowDays(now: Date): readonly string[] {
  const todayStart = Date.parse(`${dayKey(now)}T00:00:00Z`);
  return Array.from({ length: SHIP_WINDOW_DAYS }, (_, index) =>
    dayKey(new Date(todayStart - (SHIP_WINDOW_DAYS - 1 - index) * DAY_MS)),
  );
}

const DAY_LABEL = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const WEEKDAY_LABEL = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

// "2026-12-07" → "Mon 7 Dec"
export function formatShipDay(date: string): string {
  return DAY_LABEL.format(new Date(`${date}T00:00:00Z`)).replace(",", "");
}

// "2026-12-07" → "Mon"
export function formatShipWeekday(date: string): string {
  return WEEKDAY_LABEL.format(new Date(`${date}T00:00:00Z`));
}

export function shortRepo(repo: string): string {
  return repo.split("/").pop() ?? repo;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stringField(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value : undefined;
}

function repoFromApiUrl(url: string | undefined): string | undefined {
  const match = url?.match(/\/repos\/([^/]+\/[^/]+)$/);
  return match ? match[1] : undefined;
}

function isGithubUrl(url: string): boolean {
  return url.startsWith("https://github.com/");
}

// One raw search item → ShipItem, or nothing if any field is missing or malformed.
function toShipItem(raw: unknown): ShipItem[] {
  if (!isRecord(raw) || !isRecord(raw.pull_request)) return [];
  const repo = repoFromApiUrl(stringField(raw, "repository_url"));
  const title = stringField(raw, "title");
  const url = stringField(raw, "html_url");
  const mergedAt = stringField(raw.pull_request, "merged_at");
  const number = raw.number;
  if (!repo || !title || !url || !mergedAt || typeof number !== "number") return [];
  if (!isGithubUrl(url) || Number.isNaN(Date.parse(mergedAt))) return [];
  return [{ repo, title: title.trim(), number, url, mergedAt }];
}

// The set of repo full names the public listing confirms as public.
export function publicRepoNames(rawRepos: unknown): ReadonlySet<string> {
  if (!Array.isArray(rawRepos)) return new Set();
  return new Set(
    rawRepos.flatMap((repo) => {
      if (!isRecord(repo) || repo.private !== false) return [];
      if (repo.visibility !== undefined && repo.visibility !== "public") return [];
      const name = stringField(repo, "full_name");
      return name ? [name] : [];
    }),
  );
}

function countBy<T>(values: readonly T[], key: (value: T) => string): ReadonlyMap<string, number> {
  return values.reduce(
    (counts, value) => new Map(counts).set(key(value), (counts.get(key(value)) ?? 0) + 1),
    new Map<string, number>(),
  );
}

export function repoCounts(items: readonly ShipItem[]): readonly ShipRepoCount[] {
  return [...countBy(items, (item) => item.repo)]
    .map(([repo, count]) => ({ repo, count }))
    .sort((a, b) => b.count - a.count || a.repo.localeCompare(b.repo));
}

export function dayCounts(items: readonly ShipItem[], now: Date): readonly ShipDay[] {
  const counts = countBy(items, (item) => dayKey(new Date(item.mergedAt)));
  return windowDays(now).map((date) => ({ date, count: counts.get(date) ?? 0 }));
}

// Items grouped by UTC day, newest day first, newest item first within each day.
export function groupByDay(items: readonly ShipItem[]): readonly ShipDayGroup[] {
  const sorted = newestFirst(items);
  const dates = [...new Set(sorted.map((item) => dayKey(new Date(item.mergedAt))))];
  return dates.map((date) => ({
    date,
    items: sorted.filter((item) => dayKey(new Date(item.mergedAt)) === date),
  }));
}

function newestFirst(items: readonly ShipItem[]): readonly ShipItem[] {
  return [...items].sort((a, b) => Date.parse(b.mergedAt) - Date.parse(a.mergedAt));
}

function withinWindow(item: ShipItem, now: Date): boolean {
  return windowDays(now).includes(dayKey(new Date(item.mergedAt))) && Date.parse(item.mergedAt) <= now.getTime();
}

function uniqueByUrl(items: readonly ShipItem[]): readonly ShipItem[] {
  return [...new Map(items.map((item) => [item.url, item])).values()];
}

export type ShipLogInput = Readonly<{
  searchPages: readonly unknown[]; // raw JSON bodies of /search/issues pages
  publicRepos: ReadonlySet<string>;
  releases?: readonly ShipRelease[];
  now: Date;
}>;

// Raw API JSON → ShipLog. Anything not confirmed public is dropped, whatever the query said.
export function buildShipLog({ searchPages, publicRepos, releases = [], now }: ShipLogInput): ShipLog {
  const rawItems = searchPages.flatMap((page) => (isRecord(page) && Array.isArray(page.items) ? page.items : []));
  const reported = searchPages.map((page) => (isRecord(page) && typeof page.total_count === "number" ? page.total_count : 0));
  const items = newestFirst(
    uniqueByUrl(rawItems.flatMap(toShipItem)).filter((item) => publicRepos.has(item.repo) && withinWindow(item, now)),
  );
  return {
    status: "ok",
    total: items.length,
    truncated: Math.max(0, ...reported) > rawItems.length,
    repos: repoCounts(items),
    days: dayCounts(items, now),
    items,
    releases: releases.filter((release) => publicRepos.has(release.repo)),
  };
}

export function parseRelease(repo: string, raw: unknown, now: Date): ShipRelease[] {
  if (!isRecord(raw)) return [];
  const tag = stringField(raw, "tag_name");
  const url = stringField(raw, "html_url");
  const publishedAt = stringField(raw, "published_at");
  if (!tag || !url || !publishedAt || !isGithubUrl(url) || raw.draft === true || raw.prerelease === true) return [];
  if (!windowDays(now).includes(dayKey(new Date(publishedAt)))) return [];
  return [{ repo, tag, name: stringField(raw, "name") ?? tag, url, publishedAt }];
}

export function unavailable(reason: string): ShipLogUnavailable {
  return { status: "unavailable", reason };
}

// ────────────────────────────────────────────
// Fetching
// ────────────────────────────────────────────

export function searchUrl(now: Date, page: number): string {
  const since = windowDays(now)[0];
  const owners = SHIP_OWNERS.map((owner) => `user:${owner}`).join(" ");
  const query = `is:pr is:merged is:public ${owners} merged:>=${since}`;
  const params = new URLSearchParams({ q: query, sort: "updated", order: "desc", per_page: String(PER_PAGE), page: String(page) });
  return `${API_ROOT}/search/issues?${params}`;
}

function headers(token: string | undefined): Record<string, string> {
  const base = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  return token ? { ...base, Authorization: `Bearer ${token}` } : base;
}

class GithubError extends Error {}

async function getJson(fetchImpl: Fetcher, url: string, token: string | undefined): Promise<unknown> {
  const response = await fetchImpl(url, { headers: headers(token), next: { revalidate: SHIP_REFRESH_SECONDS }, signal: feedTimeout() });
  if (!response.ok) throw new GithubError(`GitHub ${response.status} for ${url.split("?")[0]}`);
  return response.json();
}

async function fetchSearchPages(fetchImpl: Fetcher, now: Date, token: string | undefined): Promise<readonly unknown[]> {
  const pages: unknown[] = [];
  for (let page = 1; page <= MAX_SEARCH_PAGES; page += 1) {
    const body = await getJson(fetchImpl, searchUrl(now, page), token);
    pages.push(body);
    const count = isRecord(body) && Array.isArray(body.items) ? body.items.length : 0;
    if (count < PER_PAGE) break;
  }
  return pages;
}

async function fetchOwnerRepos(fetchImpl: Fetcher, owner: string, token: string | undefined): Promise<unknown[]> {
  const url = `${API_ROOT}/users/${owner}/repos?type=owner&per_page=${PER_PAGE}`;
  const pages: unknown[] = [];
  for (let page = 1; page <= MAX_SEARCH_PAGES; page += 1) {
    const body = await getJson(fetchImpl, `${url}&page=${page}`, token);
    pages.push(...(Array.isArray(body) ? body : []));
    if (!Array.isArray(body) || body.length < PER_PAGE) break;
  }
  return pages;
}

async function fetchPublicRepos(fetchImpl: Fetcher, token: string | undefined): Promise<ReadonlySet<string>> {
  const perOwner = await Promise.all(SHIP_OWNERS.map((owner) => fetchOwnerRepos(fetchImpl, owner, token)));
  return publicRepoNames(perOwner.flat());
}

// Latest release of the busiest repos. Optional: a failure is logged and skipped.
async function fetchReleases(fetchImpl: Fetcher, repos: readonly string[], now: Date, token: string | undefined) {
  const results = await Promise.all(
    repos.slice(0, MAX_RELEASE_REPOS).map(async (repo) => {
      try {
        const response = await fetchImpl(`${API_ROOT}/repos/${repo}/releases/latest`, {
          headers: headers(token),
          next: { revalidate: SHIP_REFRESH_SECONDS },
          signal: feedTimeout(),
        });
        if (response.status === 404) return [];
        if (!response.ok) {
          console.error(`Ship log: GitHub ${response.status} reading the latest release of ${repo}`);
          return [];
        }
        return parseRelease(repo, await response.json(), now);
      } catch (error) {
        console.error(`Ship log: could not read the latest release of ${repo}`, error);
        return [];
      }
    }),
  );
  return results.flat();
}

export async function fetchShipLog(options: FetchShipLogOptions = {}): Promise<ShipLogResult> {
  const fetchImpl = options.fetchImpl ?? (fetch as Fetcher);
  const now = options.now ?? new Date();
  const token = options.token ?? (process.env.GITHUB_TOKEN || undefined);
  try {
    const [searchPages, publicRepos] = await Promise.all([
      fetchSearchPages(fetchImpl, now, token),
      fetchPublicRepos(fetchImpl, token),
    ]);
    const draft = buildShipLog({ searchPages, publicRepos, now });
    const releases = await fetchReleases(fetchImpl, draft.repos.map((entry) => entry.repo), now, token);
    return { ...draft, releases: releases.filter((release) => publicRepos.has(release.repo)) };
  } catch (error) {
    console.error("Ship log: GitHub feed unavailable", error);
    return unavailable(error instanceof GithubError ? error.message : "GitHub could not be reached");
  }
}
