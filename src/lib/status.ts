// Live product status: is every product the lab lists actually up?
// Server-only: it makes outbound requests and is called from server components.
import { unstable_cache } from "next/cache";
import { PRODUCTS, type Product } from "./danslab-data";

export const CHECK_INTERVAL_SECONDS = 300;
export const CHECK_TIMEOUT_MS = 8_000;
export const SLOW_THRESHOLD_MS = 3_000;
const CHECK_USER_AGENT = "DansLab-StatusCheck/1.0 (+https://danslab.vercel.app/status)";

// A login wall, a bot shield or a rate limit still proves the server is up and answering.
const REACHABLE_CLIENT_CODES: ReadonlySet<number> = new Set([401, 403, 429]);

export type CheckState = "up" | "degraded" | "down";
export type FailureKind = "timeout" | "network";

export type Classification = Readonly<{ state: CheckState; reason: string }>;

export type ProductStatus = Readonly<{
  id: string;
  name: string;
  href: string;
  color: string;
  state: CheckState;
  reason: string;
  httpStatus: number | null;
  ms: number | null;
  onSite: boolean;
  checkedAt: string;
}>;

export type StatusTotals = Readonly<{
  total: number;
  up: number;
  degraded: number;
  down: number;
  medianMs: number | null;
}>;

export type StatusReport = Readonly<{
  products: readonly ProductStatus[];
  totals: StatusTotals;
  checkedAt: string;
}>;

type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;
type CheckedProduct = Pick<Product, "id" | "name" | "href" | "color">;

// ─── Pure rules ────────────────────────────────────────────────

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/**
 * Classify a response the server actually sent (after redirects).
 * - 5xx: down (the server is failing).
 * - 401/403/429: up, an auth wall, bot shield or rate limit still proves the site is answering.
 * - any other 4xx (404, 410, ...): degraded, the site answers but the product page is missing.
 * - 2xx/3xx: up, or degraded when slower than SLOW_THRESHOLD_MS.
 */
export function classifyResponse(httpStatus: number, ms: number): Classification {
  if (httpStatus >= 500) return { state: "down", reason: `Server error ${httpStatus}` };
  if (httpStatus >= 400 && !REACHABLE_CLIENT_CODES.has(httpStatus)) {
    return { state: "degraded", reason: `Page error ${httpStatus}` };
  }
  if (ms > SLOW_THRESHOLD_MS) return { state: "degraded", reason: "Slow response" };
  if (REACHABLE_CLIENT_CODES.has(httpStatus)) return { state: "up", reason: "Up behind a gate" };
  return { state: "up", reason: "Up" };
}

export function classifyFailure(kind: FailureKind): Classification {
  return kind === "timeout"
    ? { state: "down", reason: `No answer in ${CHECK_TIMEOUT_MS / 1000} s` }
    : { state: "down", reason: "Unreachable" };
}

export function failureKind(error: unknown): FailureKind {
  const name = error instanceof Error ? error.name : "";
  return name === "TimeoutError" || name === "AbortError" ? "timeout" : "network";
}

const STATE_ORDER: Readonly<Record<CheckState, number>> = { down: 0, degraded: 1, up: 2 };

/** Down first, then degraded, then up; the original order is kept inside each group. */
export function sortByState(products: readonly ProductStatus[]): readonly ProductStatus[] {
  return products
    .map((product, index) => ({ product, index }))
    .sort((a, b) => STATE_ORDER[a.product.state] - STATE_ORDER[b.product.state] || a.index - b.index)
    .map(({ product }) => product);
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const middle = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(middle);
}

export function computeTotals(products: readonly ProductStatus[]): StatusTotals {
  const count = (state: CheckState) => products.filter((product) => product.state === state).length;
  const timings = products.flatMap((product) => (product.ms === null ? [] : [product.ms]));
  return {
    total: products.length,
    up: count("up"),
    degraded: count("degraded"),
    down: count("down"),
    medianMs: median(timings),
  };
}

export function buildReport(products: readonly ProductStatus[], checkedAt: string): StatusReport {
  return { products: sortByState(products), totals: computeTotals(products), checkedAt };
}

export function summaryLine(totals: StatusTotals): string {
  if (totals.total === 0) return "No products could be checked";
  const noun = totals.total === 1 ? "product is" : "products are";
  return `${totals.up} of ${totals.total} ${noun} up`;
}

/** "14:05 UTC", or a dash if the stamp cannot be read. */
export function formatUtcTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

export function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`;
}

export const STATE_LABEL: Readonly<Record<CheckState, string>> = {
  up: "Up",
  degraded: "Slow or partial",
  down: "Down",
};

// ─── Checks (network) ──────────────────────────────────────────

function baseStatus(product: CheckedProduct, checkedAt: string) {
  return { id: product.id, name: product.name, href: product.href, color: product.color, checkedAt };
}

function onSiteStatus(product: CheckedProduct, checkedAt: string): ProductStatus {
  // Same-site pages are served by this app, so if this page renders they are up.
  return { ...baseStatus(product, checkedAt), state: "up", reason: "Part of this site", httpStatus: null, ms: null, onSite: true };
}

async function releaseBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // The body was already closed; nothing to release.
  }
}

/** One GET (some sites refuse HEAD), following redirects, timed to the response headers. */
export async function checkProduct(
  product: CheckedProduct,
  fetcher: Fetcher = fetch,
  checkedAt: string = new Date().toISOString(),
): Promise<ProductStatus> {
  if (!isExternalHref(product.href)) return onSiteStatus(product, checkedAt);
  const base = { ...baseStatus(product, checkedAt), onSite: false };
  const started = performance.now();
  try {
    const response = await fetcher(product.href, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      headers: { "user-agent": CHECK_USER_AGENT },
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    const ms = Math.round(performance.now() - started);
    await releaseBody(response);
    return { ...base, ...classifyResponse(response.status, ms), httpStatus: response.status, ms };
  } catch (error) {
    console.error(`Status check failed for ${product.name} (${product.href})`, error);
    return { ...base, ...classifyFailure(failureKind(error)), httpStatus: null, ms: null };
  }
}

export async function checkProducts(
  products: readonly CheckedProduct[] = PRODUCTS,
  fetcher: Fetcher = fetch,
): Promise<StatusReport> {
  const checkedAt = new Date().toISOString();
  const results = await Promise.all(products.map((product) => checkProduct(product, fetcher, checkedAt)));
  return buildReport(results, checkedAt);
}

// The whole report is cached for five minutes. Inside, every request is uncached on purpose:
// a per-request data cache would replay old responses and the timings would measure the cache.
const cachedReport = unstable_cache(() => checkProducts(), ["danslab-product-status"], {
  revalidate: CHECK_INTERVAL_SECONDS,
});

/** For pages. Never throws: if the checks cannot run at all, an empty report is returned. */
export async function getStatusReport(): Promise<StatusReport> {
  try {
    return await cachedReport();
  } catch (error) {
    console.error("Product status checks could not run", error);
    return buildReport([], new Date().toISOString());
  }
}
