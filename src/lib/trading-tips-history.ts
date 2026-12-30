import { feedTimeout } from "./feed-timeout";
import { validBriefs, validScorecard, validTips } from "./trading-tips-guards";

export type SetupOutcomeStatus =
  | "TP2_HIT"
  | "TP1_HIT"
  | "SL_HIT"
  | "EXPIRED_WIN"
  | "EXPIRED_LOSS"
  /** The price never reached the entry zone while the tip was valid. */
  | "UNFILLED"
  /** The stop traded before the entry did, so the tip was void before anyone could enter. */
  | "INVALIDATED"
  | "OPEN"
  | "NO_DATA";

export type MarketRegime =
  | "RISK_ON"
  | "TRENDING_UP"
  | "RANGE_CHOP"
  | "TRENDING_DOWN"
  | "RISK_OFF"
  | "VOLATILITY_SQUEEZE";

export interface TradingTipOutcome {
  status: SetupOutcomeStatus;
  resolved: boolean;
  hitAt: string | null;
  exitPrice: number | null;
  pnlPct: number | null;
  realizedR: number | null;
  maxFavorablePct: number | null;
  maxAdversePct: number | null;
}

export interface TradingTipItem {
  id: string;
  briefId: string;
  generatedAt: string;
  expiresAt: string;
  intervalHours: number;
  providerUsed: string;
  modelUsed: string;
  marketRegime: MarketRegime;
  symbol: string;
  direction: "LONG" | "SHORT" | "WAIT";
  conviction: number;
  timeframe: string;
  entryLow: number;
  entryHigh: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  riskReward: number;
  maxLeverage: number;
  invalidation: string;
  thesis?: string | null;
  risks?: string | null;
  zmartyConfirm?: string | null;
  snapshotPrice: number;
  outcome?: TradingTipOutcome | null;
}

export interface TradingBriefItem {
  id: string;
  generatedAt: string;
  expiresAt: string;
  intervalHours: number;
  providerUsed: string;
  modelUsed: string;
  fallbackUsed: boolean;
  marketRegime: MarketRegime;
  headline: string;
  macroSummary: string;
  zmartySynthesis: string;
  avoidList: Array<{ symbol: string; reason: string }>;
  next12hChecklist: string[];
  sourcesUsed: string[];
  samanthaBriefing?: {
    status?: "queued" | "spoken" | "pending" | null;
    announcedAt?: string | null;
    en?: string | null;
    ro?: string | null;
  } | null;
  setups: TradingTipItem[];
}

export interface ProviderScoreRow {
  providerUsed: string;
  modelUsed: string;
  totalSetups: number;
  resolvedCount: number;
  openCount: number;
  wins: number;
  losses: number;
  tp1Hits: number;
  tp2Hits: number;
  slHits: number;
  winRatePct: number | null;
  tp1RatePct: number | null;
  tp2RatePct: number | null;
  avgR: number | null;
  totalR: number;
}

export interface TradingScorecard {
  evaluatedAt: string;
  overall: {
    totalSetups: number;
    resolvedCount: number;
    openCount: number;
    wins: number;
    losses: number;
    tp1Hits: number;
    tp2Hits: number;
    slHits: number;
    winRatePct: number | null;
    tp1RatePct: number | null;
    tp2RatePct: number | null;
    avgR: number | null;
    totalR: number;
  };
  byProvider: ProviderScoreRow[];
  outcomes: unknown[];
}

export interface TradingHistoryPayload {
  version: 1;
  updatedAt: string | null;
  source: string;
  scheduleHours: number;
  siteUrl: string;
  summary: {
    totalBriefs: number;
    totalTips: number;
    actionableTips: number;
    samanthaSpokenCount: number;
    winRatePct: number | null;
    avgR: number | null;
    totalR: number;
    resolvedCount: number;
    openCount: number;
    bestProvider: string | null;
  };
  scorecard: TradingScorecard | null;
  briefs: TradingBriefItem[];
  tips: TradingTipItem[];
}

export interface TradingHistoryLoadResult {
  payload: TradingHistoryPayload;
  feedSource: "github-api" | "github-raw" | "empty-fallback";
  fetchedAt: string;
  error: string | null;
}

export const DANSLAB_HISTORY_API_URL =
  "https://api.github.com/repos/DansiDanutz/DansLab/contents/trading-tips-history.json?ref=data/trading-tips";
export const DANSLAB_HISTORY_RAW_URL =
  "https://raw.githubusercontent.com/DansiDanutz/DansLab/data/trading-tips/trading-tips-history.json";

export function emptyTradingHistoryPayload(): TradingHistoryPayload {
  return {
    version: 1,
    updatedAt: null,
    source: "SemeOS Trading Commander (Mac Studio)",
    scheduleHours: 12,
    siteUrl: "https://danslab.vercel.app/history",
    summary: {
      totalBriefs: 0,
      totalTips: 0,
      actionableTips: 0,
      samanthaSpokenCount: 0,
      winRatePct: null,
      avgR: null,
      totalR: 0,
      resolvedCount: 0,
      openCount: 0,
      bestProvider: null,
    },
    scorecard: null,
    briefs: [],
    tips: [],
  };
}

export function parseTradingHistoryPayload(raw: unknown): TradingHistoryPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<TradingHistoryPayload>;
  if (!Array.isArray(obj.briefs) || !Array.isArray(obj.tips)) return null;
  const fallback = emptyTradingHistoryPayload();
  const briefs = validBriefs(obj.briefs);
  const tips = validTips(obj.tips);
  return {
    version: 1,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : null,
    source: typeof obj.source === "string" && obj.source ? obj.source : fallback.source,
    scheduleHours: typeof obj.scheduleHours === "number" && obj.scheduleHours > 0 ? obj.scheduleHours : 12,
    siteUrl: typeof obj.siteUrl === "string" && obj.siteUrl ? obj.siteUrl : fallback.siteUrl,
    summary: {
      totalBriefs: typeof obj.summary?.totalBriefs === "number" ? obj.summary.totalBriefs : briefs.length,
      totalTips: typeof obj.summary?.totalTips === "number" ? obj.summary.totalTips : tips.length,
      actionableTips:
        typeof obj.summary?.actionableTips === "number"
          ? obj.summary.actionableTips
          : tips.filter((t) => t.direction === "LONG" || t.direction === "SHORT").length,
      samanthaSpokenCount:
        typeof obj.summary?.samanthaSpokenCount === "number"
          ? obj.summary.samanthaSpokenCount
          : briefs.filter((b) => b.samanthaBriefing?.status === "spoken").length,
      winRatePct: typeof obj.summary?.winRatePct === "number" ? obj.summary.winRatePct : null,
      avgR: typeof obj.summary?.avgR === "number" ? obj.summary.avgR : null,
      totalR: typeof obj.summary?.totalR === "number" ? obj.summary.totalR : 0,
      resolvedCount: typeof obj.summary?.resolvedCount === "number" ? obj.summary.resolvedCount : 0,
      openCount: typeof obj.summary?.openCount === "number" ? obj.summary.openCount : 0,
      bestProvider: typeof obj.summary?.bestProvider === "string" ? obj.summary.bestProvider : null,
    },
    scorecard: validScorecard(obj.scorecard),
    briefs,
    tips,
  };
}

export async function fetchTradingTipsHistory(
  fetchImpl: typeof fetch = fetch,
): Promise<TradingHistoryLoadResult> {
  const fetchedAt = new Date().toISOString();
  const errors: string[] = [];

  // 1. Primary: GitHub Contents API raw accept header (instant freshness after SemeOS Mac Studio publish)
  try {
    const res = await fetchImpl(DANSLAB_HISTORY_API_URL, {
      headers: {
        accept: "application/vnd.github.raw+json",
        "user-agent": "DansLab-Trading-History",
      },
      next: { revalidate: 30 },
      signal: feedTimeout(),
    } as RequestInit);
    if (res.ok) {
      const parsed = parseTradingHistoryPayload(await res.json());
      if (parsed) {
        return { payload: parsed, feedSource: "github-api", fetchedAt, error: null };
      }
      errors.push("GitHub API returned unexpected JSON shape.");
    } else if (res.status !== 404) {
      errors.push(`GitHub API HTTP ${res.status}`);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "GitHub API fetch failed");
  }

  // 2. Fallback: raw.githubusercontent.com (no GitHub API rate limit)
  try {
    const res = await fetchImpl(DANSLAB_HISTORY_RAW_URL, {
      cache: "no-store",
      signal: feedTimeout(),
      headers: { "user-agent": "DansLab-Trading-History" },
    });
    if (res.ok) {
      const parsed = parseTradingHistoryPayload(await res.json());
      if (parsed) {
        return { payload: parsed, feedSource: "github-raw", fetchedAt, error: null };
      }
      errors.push("Raw GitHub feed returned unexpected JSON shape.");
    } else if (res.status === 404) {
      return {
        payload: emptyTradingHistoryPayload(),
        feedSource: "empty-fallback",
        fetchedAt,
        error: null,
      };
    } else {
      errors.push(`Raw GitHub HTTP ${res.status}`);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "Raw GitHub fetch failed");
  }

  if (errors.length) console.error(`Trading tips feed unavailable: ${errors.join(" · ")}`);
  return {
    payload: emptyTradingHistoryPayload(),
    feedSource: "empty-fallback",
    fetchedAt,
    error: errors.length ? errors.join(" · ") : null,
  };
}

export type DirectionFilter = "ALL" | "LONG" | "SHORT" | "WAIT";
export type OutcomeFilter = "ALL" | "WIN" | "LOSS" | "OPEN" | "UNGRADED";

export function filterTradingTips(
  tips: readonly TradingTipItem[],
  filters: {
    direction: DirectionFilter;
    outcome: OutcomeFilter;
    provider: string;
    query: string;
  },
): TradingTipItem[] {
  const q = filters.query.trim().toLowerCase();
  return tips.filter((tip) => {
    if (filters.direction !== "ALL" && tip.direction !== filters.direction) return false;
    if (filters.provider !== "ALL" && tip.providerUsed !== filters.provider) return false;
    if (filters.outcome !== "ALL") {
      const st = tip.outcome?.status ?? null;
      if (filters.outcome === "WIN" && st !== "TP2_HIT" && st !== "TP1_HIT" && st !== "EXPIRED_WIN") return false;
      if (filters.outcome === "LOSS" && st !== "SL_HIT" && st !== "EXPIRED_LOSS") return false;
      if (filters.outcome === "OPEN" && st !== "OPEN") return false;
      if (filters.outcome === "UNGRADED" && st !== null && st !== "NO_DATA") return false;
    }
    if (q) {
      const hay = `${tip.symbol} ${tip.direction} ${tip.providerUsed} ${tip.modelUsed} ${tip.thesis ?? ""} ${tip.zmartyConfirm ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function formatTipPrice(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return "—";
  if (value >= 1000) return `$${value.toLocaleString("en-US", { maximumFractionDigits: 1 })}`;
  if (value >= 10) return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (value >= 0.5) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(5)}`;
}

export function formatOutcomeBadge(outcome: TradingTipOutcome | null | undefined): { label: string; tone: "win" | "loss" | "open" | "muted" } {
  if (!outcome) return { label: "PENDING 12H", tone: "muted" };
  const rText =
    typeof outcome.realizedR === "number" && Number.isFinite(outcome.realizedR)
      ? ` ${outcome.realizedR >= 0 ? "+" : ""}${outcome.realizedR.toFixed(2)}R`
      : "";
  switch (outcome.status) {
    case "TP2_HIT":
      return { label: `TP2 HIT${rText}`, tone: "win" };
    case "TP1_HIT":
      return { label: `TP1 HIT${rText}`, tone: "win" };
    case "EXPIRED_WIN":
      return { label: `12H WIN${rText}`, tone: "win" };
    case "SL_HIT":
      return { label: `SL HIT${rText}`, tone: "loss" };
    case "EXPIRED_LOSS":
      return { label: `12H LOSS${rText}`, tone: "loss" };
    case "OPEN":
      return { label: `LIVE OPEN${rText}`, tone: "open" };
    case "UNFILLED":
      return outcome.resolved ? { label: "ENTRY NOT REACHED", tone: "muted" } : { label: "WAITING FOR ENTRY", tone: "open" };
    case "INVALIDATED":
      return { label: "VOID · STOP BEFORE ENTRY", tone: "muted" };
    default:
      return { label: "NO CANDLES", tone: "muted" };
  }
}

export function formatRegimeLabel(regime: MarketRegime): string {
  return regime.replace(/_/g, " ");
}

const HOUR_MS = 3_600_000;
/** One brief may be missed (the Mac restarts, a model fails); two in a row is worth telling the visitor. */
const LATE_AFTER_BRIEFS = 2;

/** Compared with the time of the read, not the visitor's clock, so server and browser agree. */
export function isHistoryStale({ payload, fetchedAt }: TradingHistoryLoadResult): boolean {
  if (payload.updatedAt === null) return false;
  return Date.parse(fetchedAt) - Date.parse(payload.updatedAt) > LATE_AFTER_BRIEFS * payload.scheduleHours * HOUR_MS;
}

/** Preserve previously loaded history if a background/manual refresh hits a transient upstream error. */
export function mergeRefreshedHistory(
  prev: TradingHistoryLoadResult,
  next: TradingHistoryLoadResult,
): TradingHistoryLoadResult {
  if (next.feedSource === "empty-fallback" && next.error && prev.payload.briefs.length > 0) {
    return {
      ...prev,
      fetchedAt: next.fetchedAt,
      error: next.error,
    };
  }
  return next;
}

/** Return only briefs that have matching tips, with each brief's setups narrowed to the active filter set. */
export function filterBriefsWithMatchingSetups(
  briefs: readonly TradingBriefItem[],
  filteredTips: readonly TradingTipItem[],
  hasActiveFilter: boolean,
): TradingBriefItem[] {
  if (!hasActiveFilter) return [...briefs];
  const allowedIds = new Set(filteredTips.map((tip) => tip.id));
  const out: TradingBriefItem[] = [];
  for (const brief of briefs) {
    const setups = brief.setups.filter((tip) => allowedIds.has(tip.id));
    if (setups.length > 0) {
      out.push({ ...brief, setups });
    }
  }
  return out;
}
