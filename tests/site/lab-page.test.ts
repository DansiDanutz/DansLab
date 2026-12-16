import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { metadata } from "../../src/app/lab/page";
import { LabHero } from "../../src/components/lab/LabHero";
import { LabShips, LabTeam } from "../../src/components/lab/LabRoster";
import { LabFloor, LabInstruments, LabLanes } from "../../src/components/lab/LabWorkshop";
import type { ActivityItem } from "../../src/lib/hero-feed";
import { BENCHES, INSTRUMENTS, SHIPS } from "../../src/lib/lab-data";

const merge = (id: number): ActivityItem => ({ id: `pr-${id}`, age: `${id}h`, agent: "github", verb: "merged", target: `DansLab #${id} · change`, icon: "⌥" });

test("the lab's build log lists real merges with their age, newest first", () => {
  const html = renderToStaticMarkup(createElement(LabHero, { feed: { headlines: [], emptyNote: "", activity: Array.from({ length: 12 }, (_, i) => merge(i + 1)) } }));
  const shown = [...html.matchAll(/DansLab #(\d+)/g)].map((match) => Number(match[1]));
  assert.deepEqual(shown, [1, 2, 3, 4, 5, 6, 7]);
  assert.match(html, />1h</);
});

test("the build log says why it is empty instead of inventing lines", () => {
  const html = renderToStaticMarkup(createElement(LabHero, { feed: { headlines: [], activity: [], emptyNote: "Nothing merged in the last 7 days." } }));
  assert.match(html, /Nothing merged in the last 7 days\./);
  assert.doesNotMatch(html, /lab-hero-card-line"/);
});

test("illustrations on the lab page are labelled as examples, not live readings", () => {
  const floor = renderToStaticMarkup(createElement(LabFloor));
  const lanes = renderToStaticMarkup(createElement(LabLanes));
  assert.match(floor, /not live readings/);
  assert.match(lanes, /example board, not a live feed/i);
  assert.match(lanes, /href="\/shipped"/);
  assert.doesNotMatch(floor + lanes, /right now|rolling hour|CURRENT WIP|real assignment/i);
});

test("instruments show counts without made-up trend lines", () => {
  const html = renderToStaticMarkup(createElement(LabInstruments));
  assert.equal(html.match(/class="lab-inst"/g)?.length, INSTRUMENTS.length);
  assert.doesNotMatch(html, /<svg/);
});

test("section numbers run in order with no gap", () => {
  const html = [LabFloor, LabLanes, LabInstruments, LabTeam, LabShips].map((section) => renderToStaticMarkup(createElement(section))).join("");
  assert.deepEqual([...html.matchAll(/§ (\d\d)/g)].map((match) => match[1]), ["01", "02", "04", "05", "06"]);
});

test("the search description names the benches and products the page really has", () => {
  assert.equal(BENCHES.length, 7);
  assert.equal(SHIPS.length, 5);
  assert.match(String(metadata.description), /[Ss]even benches/);
  assert.doesNotMatch(String(metadata.description), /Trading Desk|10 builds|8 live|4 live/);
});
