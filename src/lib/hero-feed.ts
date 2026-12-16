// What the home hero says is happening, taken from the same GitHub data as /shipped.
import { SHIP_WINDOW_DAYS, shortRepo, type ShipLogResult } from "./shiplog";

export type ActivityItem = Readonly<{
  id: string;
  age: string;
  agent: string;
  verb: string;
  target: string;
  icon: string;
}>;

export type HeroFeed = Readonly<{
  headlines: readonly string[];
  activity: readonly ActivityItem[];
  emptyNote: string; // shown in place of the rows when there are none
}>;

const UNAVAILABLE_NOTE = "The GitHub feed is not answering right now.";
const QUIET_NOTE = `Nothing merged in the last ${SHIP_WINDOW_DAYS} days.`;

const MAX_ACTIVITY = 12;
const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const DAY_MINUTES = 24 * HOUR_MINUTES;
const SHOW_DAYS_FROM = 2 * DAY_MINUTES;

// The fleet's fixed schedule. Nothing here may claim that something just happened.
const STANDING_HEADLINES = [
  "Hermes scopes the day · 06:30",
  "Doctor watchdog · every 15 min",
  "Every episode at /videos",
] as const;

export function formatAge(minutes: number): string {
  const whole = Math.max(0, Math.floor(minutes));
  if (whole < HOUR_MINUTES) return `${whole}m`;
  if (whole < SHOW_DAYS_FROM) return `${Math.floor(whole / HOUR_MINUTES)}h`;
  return `${Math.floor(whole / DAY_MINUTES)}d`;
}

export function heroFeed(log: ShipLogResult, now: Date): HeroFeed {
  if (log.status !== "ok") return { headlines: STANDING_HEADLINES, activity: [], emptyNote: UNAVAILABLE_NOTE };

  const merges = log.items.map((item) => ({
    at: item.mergedAt,
    id: item.url,
    verb: "merged",
    target: `${shortRepo(item.repo)} #${item.number} · ${item.title}`,
    icon: "⌥",
  }));
  const releases = log.releases.map((release) => ({
    at: release.publishedAt,
    id: release.url,
    verb: "released",
    target: release.name,
    icon: "↗",
  }));
  const newestFirst = <T extends { at: string }>(items: readonly T[]): T[] =>
    [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  const [latestRelease] = newestFirst(releases);
  return {
    emptyNote: QUIET_NOTE,
    headlines: [
      `${log.total}${log.truncated ? "+" : ""} pull requests merged this week`,
      ...(latestRelease ? [`${latestRelease.target} released`] : []),
      ...STANDING_HEADLINES,
    ],
    activity: newestFirst([...merges, ...releases])
      .slice(0, MAX_ACTIVITY)
      .map(({ at, ...item }) => ({
        ...item,
        agent: "github",
        age: formatAge((now.getTime() - Date.parse(at)) / MINUTE_MS),
      })),
  };
}
