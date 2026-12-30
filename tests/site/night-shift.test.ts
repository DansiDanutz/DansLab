import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Hero } from "../../src/components/danslab/Hero";
import { AGENTS } from "../../src/lib/danslab-data";
import { nightShift, nightShiftHeadline, shiftPlace, type NightShift } from "../../src/lib/night-shift";
import type { ShipItem, ShipLog } from "../../src/lib/shiplog";

const NOW = new Date("2026-12-30T02:15:00Z"); // 04:15 in Cluj
const merge = (number: number, mergedAt: string): ShipItem => ({
  repo: "DansiDanutz/DansLab",
  title: `feat: change ${number}`,
  number,
  url: `https://github.com/DansiDanutz/DansLab/pull/${number}`,
  mergedAt,
});
const logOf = (items: readonly ShipItem[], truncated = false): ShipLog => ({
  status: "ok", total: items.length, truncated, repos: [], days: [], items, releases: [],
});
const shiftOf = (items: readonly ShipItem[], truncated = false): NightShift => {
  const shift = nightShift(logOf(items, truncated), NOW);
  assert.ok(shift);
  return shift;
};
const render = (shift: NightShift | null): string => renderToStaticMarkup(createElement(Hero, { shift }));

const AFTERNOON = merge(1, "2026-12-28T13:00:00Z"); // 15:00
const LATE = merge(2, "2026-12-28T21:00:00Z"); // 23:00, the first minute of the night
const EARLY = merge(3, "2026-12-29T04:59:00Z"); // 06:59, the last
const MORNING = merge(4, "2026-12-29T05:00:00Z"); // 07:00

test("a moment lands on the noon-to-noon shift it belongs to, in Cluj time", () => {
  assert.deepEqual(shiftPlace(new Date(AFTERNOON.mergedAt)), { date: "2026-12-28", day: "Mon 28", time: "15:00", position: 3 / 24, night: false });
  assert.deepEqual(shiftPlace(new Date("2026-12-29T00:00:00Z")), { date: "2026-12-28", day: "Tue 29", time: "02:00", position: 14 / 24, night: true });
  assert.equal(shiftPlace(new Date("2026-12-29T09:59:00Z")).date, "2026-12-28", "11:59 still closes the old shift");
  assert.equal(shiftPlace(new Date("2026-12-29T10:00:00Z")).date, "2026-12-29", "noon opens a new one");
});

test("summer time is followed, so the night does not move by an hour in July", () => {
  assert.equal(shiftPlace(new Date("2026-07-01T20:00:00Z")).time, "23:00");
  assert.equal(shiftPlace(new Date("2026-07-01T20:00:00Z")).night, true);
});

test("the night runs from 23:00 up to, not including, 07:00", () => {
  const nights = [AFTERNOON, LATE, EARLY, MORNING].map((item) => shiftPlace(new Date(item.mergedAt)).night);
  assert.deepEqual(nights, [false, true, true, false]);
});

test("there is a row for every shift the feed covers in full, empty ones included", () => {
  const { shifts, total, nightTotal } = shiftOf([MORNING, EARLY, LATE, AFTERNOON]);
  assert.deepEqual(shifts.map(({ label, marks }) => [label, marks.length]), [
    ["Thu 24", 0], ["Fri 25", 0], ["Sat 26", 0], ["Sun 27", 0], ["Mon 28", 4], ["Tue 29", 0],
  ]);
  assert.deepEqual(shifts[4].marks.map(({ number }) => number), [1, 2, 3, 4], "in the order they happened");
  assert.deepEqual([total, nightTotal], [4, 2]);
});

test("a merge from before the first full shift is left out, of the count too", () => {
  assert.equal(shiftOf([merge(9, "2026-12-24T03:00:00Z")]).total, 0);
});

test("the headline states only what the marks show", () => {
  assert.equal(nightShiftHeadline(shiftOf([LATE, AFTERNOON])), "1 of 2 merges landed overnight this week");
  assert.equal(nightShiftHeadline(shiftOf([AFTERNOON])), "1 merge this week");
  assert.equal(nightShiftHeadline(shiftOf([])), "Nothing merged this week yet");
  assert.equal(nightShiftHeadline(shiftOf([LATE, AFTERNOON], true)), "1+ merges landed overnight this week");
});

test("the hero names Dan, the real fleet size and the newest merge, and links to contact", () => {
  const html = render(shiftOf([MORNING, LATE]));
  assert.ok(html.replace(/<!-- -->/g, "").includes(`One founder. ${AGENTS.length} AI agents.`));
  assert.match(html, /Dan Semenescu/);
  assert.match(html, /href="\/contact"/);
  assert.match(html, /href="https:\/\/github\.com\/DansiDanutz\/DansLab\/pull\/4"/);
  assert.equal(html.match(/shift-mark/g)?.length, 2);
  assert.doesNotMatch(html, /shift-now/, "the current time is drawn in the browser, not at build time");
});

test("when GitHub does not answer, the page says so and draws no chart", () => {
  assert.equal(nightShift({ status: "unavailable", reason: "GitHub 503" }, NOW), null);
  const html = render(null);
  assert.match(html, /GitHub feed is not answering/);
  assert.doesNotMatch(html, /shift-plot|503/);
});

test("a quiet week shows the empty chart and blames nobody", () => {
  const html = render(shiftOf([]));
  assert.match(html, /Nothing merged this week yet/);
  assert.doesNotMatch(html, /not answering|shift-readout/);
});
