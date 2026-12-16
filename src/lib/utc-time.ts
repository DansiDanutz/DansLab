const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const twoDigits = (value: number): string => String(value).padStart(2, "0");

type UtcTimeOptions = Readonly<{ withYear?: boolean; fallback?: string }>;

/**
 * "16 Dec, 04:05 UTC". Built by hand instead of with Intl so the server and every visitor's
 * browser produce the same text; a local time zone here breaks hydration.
 */
export function formatUtcTime(iso: string | null | undefined, { withYear = false, fallback = "—" }: UtcTimeOptions = {}): string {
  const date = new Date(iso ?? Number.NaN);
  if (Number.isNaN(date.getTime())) return fallback;
  const year = withYear ? ` ${date.getUTCFullYear()}` : "";
  const day = `${twoDigits(date.getUTCDate())} ${MONTHS[date.getUTCMonth()]}${year}`;
  return `${day}, ${twoDigits(date.getUTCHours())}:${twoDigits(date.getUTCMinutes())} UTC`;
}
