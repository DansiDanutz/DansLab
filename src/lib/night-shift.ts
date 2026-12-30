// The home page chart: this week's merged pull requests, placed on the clock in Cluj.
// Each row is one shift, noon to noon, so a whole night sits in the middle of it.
import { shortRepo, windowDays, type ShipItem, type ShipLogResult } from "./shiplog";

export const LAB_TIME_ZONE = "Europe/Bucharest";
export const NIGHT_START_HOUR = 23;
export const NIGHT_END_HOUR = 7;

const HOURS = 24;
const NOON = 12;
const DAY_MS = 86_400_000;

export type ShiftMark = Readonly<{
  url: string;
  repo: string;
  number: number;
  title: string;
  day: string; // "Wed 30", the calendar day in Cluj
  time: string; // "04:13" in Cluj
  position: number; // 0 (noon) to 1 (the next noon)
  night: boolean;
}>;

export type Shift = Readonly<{ date: string; label: string; marks: readonly ShiftMark[] }>;

export type NightShift = Readonly<{
  shifts: readonly Shift[]; // oldest first
  total: number;
  nightTotal: number;
  truncated: boolean;
}>;

const LAB_CLOCK = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAB_TIME_ZONE,
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", timeZone: "UTC" });

const dayLabel = (utcMidnight: number): string => DAY_FORMAT.format(new Date(utcMidnight)).replace(",", "");

/** Where a moment falls on the chart. */
export function shiftPlace(at: Date): Readonly<{ date: string; day: string; time: string; position: number; night: boolean }> {
  const part = Object.fromEntries(LAB_CLOCK.formatToParts(at).map(({ type, value }) => [type, value]));
  const hour = Number(part.hour);
  const localDay = Date.parse(`${part.year}-${part.month}-${part.day}T00:00:00Z`);
  // Before noon still belongs to the shift that began the day before.
  const shiftDay = hour < NOON ? localDay - DAY_MS : localDay;
  return {
    date: new Date(shiftDay).toISOString().slice(0, 10),
    day: dayLabel(localDay),
    time: `${part.hour}:${part.minute}`,
    position: (((hour + NOON) % HOURS) + Number(part.minute) / 60) / HOURS,
    night: hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR,
  };
}

/** Every shift the ship log covers from its start, up to the one running now. */
function shiftDates(now: Date): readonly string[] {
  const first = windowDays(now)[0];
  const last = Date.parse(`${shiftPlace(now).date}T00:00:00Z`);
  const count = Math.round((last - Date.parse(`${first}T00:00:00Z`)) / DAY_MS) + 1;
  return Array.from({ length: count }, (_, index) => new Date(last - (count - 1 - index) * DAY_MS).toISOString().slice(0, 10));
}

function toMark(item: ShipItem): ShiftMark & { date: string } {
  const { url, repo, number, title } = item;
  return { url, repo: shortRepo(repo), number, title, ...shiftPlace(new Date(item.mergedAt)) };
}

/** Null when GitHub did not answer, so the page can say so instead of drawing an empty week. */
export function nightShift(log: ShipLogResult, now: Date): NightShift | null {
  if (log.status !== "ok") return null;
  const marks = log.items.map(toMark);
  const shifts = shiftDates(now).map((date) => ({
    date,
    label: dayLabel(Date.parse(`${date}T00:00:00Z`)),
    marks: marks
      .filter((mark) => mark.date === date)
      .map(({ date: _date, ...mark }) => mark)
      .sort((a, b) => a.position - b.position),
  }));
  const shown = shifts.flatMap((shift) => shift.marks);
  return {
    shifts,
    total: shown.length,
    nightTotal: shown.filter((mark) => mark.night).length,
    truncated: log.truncated,
  };
}

const merges = (count: number): string => `${count} ${count === 1 ? "merge" : "merges"}`;

/** The finding, in one line. It never claims a night's work that did not happen. */
export function nightShiftHeadline({ total, nightTotal, truncated }: NightShift): string {
  if (total === 0) return "Nothing merged this week yet";
  if (nightTotal === 0) return `${merges(total)} this week`;
  // With older merges missing from the feed, a share of the total would be wrong.
  if (truncated) return `${nightTotal}+ merges landed overnight this week`;
  return `${nightTotal} of ${merges(total)} landed overnight this week`;
}
