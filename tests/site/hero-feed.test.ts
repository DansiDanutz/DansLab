import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Hero } from "../../src/components/danslab/Hero";
import { StatStrip } from "../../src/components/danslab/StatStrip";
import { AGENTS, STATS } from "../../src/lib/danslab-data";
import { formatAge, heroFeed } from "../../src/lib/hero-feed";
import type { ShipLog } from "../../src/lib/shiplog";

const NOW = new Date("2026-12-16T06:00:00Z");
const merge = (number: number, mergedAt: string) => ({
  repo: "DansiDanutz/DansLab",
  title: `feat: change ${number}`,
  number,
  url: `https://github.com/DansiDanutz/DansLab/pull/${number}`,
  mergedAt,
});
const LOG: ShipLog = {
  status: "ok",
  total: 42,
  truncated: false,
  repos: [{ repo: "DansiDanutz/DansLab", count: 42 }],
  days: [],
  items: [merge(82, "2026-12-16T05:30:00Z"), merge(81, "2026-12-14T15:11:00Z")],
  releases: [
    { repo: "DansiDanutz/NervixPay", tag: "mobile-v1.1.2", name: "NervixPay Mobile POS 1.1.2", url: "https://github.com/DansiDanutz/NervixPay/releases/1", publishedAt: "2026-12-16T01:00:00Z" },
  ],
};

test("the hero log mixes real merges and releases, newest first, with their real age", () => {
  const { activity } = heroFeed(LOG, NOW);
  assert.deepEqual(
    activity.map(({ verb, target, age }) => [age, verb, target]),
    [
      ["30m", "merged", "DansLab #82 · feat: change 82"],
      ["5h", "released", "NervixPay Mobile POS 1.1.2"],
      ["38h", "merged", "DansLab #81 · feat: change 81"],
    ],
  );
});

test("the live pill quotes this week's merge count and the newest release", () => {
  const { headlines } = heroFeed(LOG, NOW);
  assert.ok(headlines.includes("42 pull requests merged this week"));
  assert.ok(headlines.includes("NervixPay Mobile POS 1.1.2 released"));
  assert.ok(heroFeed({ ...LOG, truncated: true }, NOW).headlines.includes("42+ pull requests merged this week"));
});

test("when GitHub does not answer, nothing invented is shown", () => {
  const feed = heroFeed({ status: "unavailable", reason: "GitHub 503" }, NOW);
  assert.deepEqual(feed.activity, []);
  assert.ok(feed.headlines.length > 0);
  assert.ok(feed.headlines.every((line) => !/merged|released|shipped/.test(line)));
  assert.match(renderToStaticMarkup(createElement(Hero, { feed })), /GitHub feed is not answering/);
});

test("a quiet week says so, instead of blaming GitHub", () => {
  const html = renderToStaticMarkup(createElement(Hero, { feed: heroFeed({ ...LOG, total: 0, items: [], releases: [] }, NOW) }));
  assert.match(html, /Nothing merged in the last 7 days/);
  assert.doesNotMatch(html, /not answering/);
});

test("ages read as minutes, hours, then days, and never negative", () => {
  assert.deepEqual([0, 59, 60, 60 * 47, 60 * 48, 60 * 24 * 6].map(formatAge), ["0m", "59m", "1h", "47h", "2d", "6d"]);
  assert.equal(formatAge(-5), "0m");
});

test("the hero states the real fleet size and no made-up clock", () => {
  const html = renderToStaticMarkup(createElement(Hero, { feed: heroFeed(LOG, NOW) }));
  assert.ok(html.includes(`${AGENTS.length} agents · no sleep`));
  assert.doesNotMatch(html, /sixteen|23:14/);
  assert.match(html, /UTC --:--:--/, "the clock starts in the browser, not at build time");
});

test("the stats show their real values before any JavaScript runs", () => {
  const html = renderToStaticMarkup(createElement(StatStrip));
  for (const stat of STATS) {
    assert.ok(html.includes(`<div class="dl-stat-num">${stat.value}<span class="dl-stat-suffix">${stat.suffix}</span></div>`), stat.label);
  }
});
