import type {
  ProviderScoreRow,
  TradingBriefItem,
  TradingScorecard,
  TradingTipItem,
} from "./trading-tips-history";

// The trading-tips feed is written by another machine. Each guard asks only for what /history cannot
// show an entry without, so a malformed one is skipped instead of crashing the page. What the page
// can do without (a grade, a thesis, the Romanian text) may be missing.

type Row = Readonly<Record<string, unknown>>;

const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const isMissing = (value: unknown): boolean => value === undefined || value === null;
const isOptionalText = (value: unknown): boolean => isMissing(value) || isText(value);
const isNumberOrNull = (value: unknown): boolean => value === null || isNumber(value);

const every = (row: Row, keys: readonly string[], isValid: (value: unknown) => boolean): boolean =>
  keys.every((key) => isValid(row[key]));

const ENGINE_TEXT = ["id", "generatedAt", "expiresAt", "providerUsed", "modelUsed", "marketRegime"] as const;
const TIP_TEXT = [...ENGINE_TEXT, "briefId", "symbol", "direction", "timeframe", "invalidation"] as const;
const TIP_OPTIONAL_TEXT = ["thesis", "risks", "zmartyConfirm"] as const;
const TIP_NUMBERS = ["conviction", "riskReward", "maxLeverage"] as const;
// The cards show "—" for a price that is null.
const TIP_PRICES = ["entryLow", "entryHigh", "stopLoss", "tp1", "tp2", "snapshotPrice"] as const;
const BRIEF_TEXT = [...ENGINE_TEXT, "headline", "macroSummary", "zmartySynthesis"] as const;
const SCORE_TEXT = ["providerUsed", "modelUsed"] as const;
const SCORE_NUMBERS = ["totalSetups", "resolvedCount", "openCount", "tp1Hits", "tp2Hits", "slHits", "totalR"] as const;
const SCORE_RATES = ["winRatePct", "avgR"] as const;

const isOutcome = (value: unknown): boolean => isMissing(value) || (isRow(value) && isText(value.status));

const isSpokenBriefing = (value: unknown): boolean =>
  isMissing(value) || (isRow(value) && every(value, ["status", "announcedAt", "en", "ro"], isOptionalText));

const isAvoidEntry = (value: unknown): boolean => isRow(value) && every(value, ["symbol", "reason"], isText);

const isTip = (value: unknown): value is TradingTipItem =>
  isRow(value) &&
  every(value, TIP_TEXT, isText) &&
  every(value, TIP_OPTIONAL_TEXT, isOptionalText) &&
  every(value, TIP_NUMBERS, isNumber) &&
  every(value, TIP_PRICES, isNumberOrNull) &&
  isOutcome(value.outcome);

const isBrief = (value: unknown): value is TradingBriefItem =>
  isRow(value) &&
  every(value, BRIEF_TEXT, isText) &&
  isSpokenBriefing(value.samanthaBriefing) &&
  Array.isArray(value.setups) &&
  Array.isArray(value.avoidList) &&
  value.avoidList.every(isAvoidEntry) &&
  Array.isArray(value.next12hChecklist) &&
  value.next12hChecklist.every(isText);

const isScoreRow = (value: unknown): value is ProviderScoreRow =>
  isRow(value) &&
  every(value, SCORE_TEXT, isText) &&
  every(value, SCORE_NUMBERS, isNumber) &&
  every(value, SCORE_RATES, isNumberOrNull);

function keepValid<T>(rows: readonly unknown[], isValid: (row: unknown) => row is T, what: string): T[] {
  const valid = rows.filter(isValid);
  const skipped = rows.length - valid.length;
  if (skipped > 0) console.error(`[trading-tips] skipped ${skipped} malformed ${what}`);
  return valid;
}

export const validTips = (rows: readonly unknown[]): TradingTipItem[] => keepValid(rows, isTip, "tips");

export const validBriefs = (rows: readonly unknown[]): TradingBriefItem[] =>
  keepValid(rows, isBrief, "briefs").map((brief) => ({ ...brief, setups: keepValid(brief.setups, isTip, "setups") }));

/** The model leaderboard, or null when the feed has none that can be shown. */
export function validScorecard(value: unknown): TradingScorecard | null {
  if (!isRow(value) || !isText(value.evaluatedAt) || !Array.isArray(value.byProvider)) return null;
  const byProvider = keepValid(value.byProvider, isScoreRow, "scorecard rows");
  return { ...(value as unknown as TradingScorecard), byProvider };
}
