import assert from "node:assert/strict";
import { test } from "node:test";

import { filmEntries, rssXml, shippedEntries } from "../../src/lib/ship-feed";
import { unavailable, type ShipItem, type ShipLog } from "../../src/lib/shiplog";
import { VIDEOS } from "../../src/lib/videos";

const NOW = new Date("2026-12-16T06:00:00Z");
const merge = (number: number, mergedAt: string, title = `feat: change ${number}`): ShipItem => ({
  repo: "DansiDanutz/DansLab", title, number, mergedAt, url: `https://github.com/DansiDanutz/DansLab/pull/${number}`,
});
const logOf = (items: readonly ShipItem[], truncated = false): ShipLog => ({
  status: "ok", total: items.length, truncated, repos: [], days: [], items, releases: [],
});

test("each finished day is one entry; today waits until it is over", () => {
  const entries = shippedEntries(logOf([
    merge(3, "2026-12-16T05:00:00Z"), merge(2, "2026-12-15T20:00:00Z"), merge(1, "2026-12-15T09:00:00Z"),
  ]), NOW);
  assert.equal(entries.length, 1);
  assert.match(entries[0].title, /2 pull requests merged in DansLab$/);
  assert.ok(Date.parse(entries[0].date) < NOW.getTime());
});

test("a log that is missing or incomplete adds no days rather than wrong counts", () => {
  assert.deepEqual(shippedEntries(unavailable("GitHub 403"), NOW), []);
  assert.deepEqual(shippedEntries(logOf([merge(1, "2026-12-15T09:00:00Z")], true), NOW), []);
});

test("the feed is newest first, and titles cannot break the XML", () => {
  const nasty = "fix: <script> & \"quotes\" ]]>\u0007";
  const xml = rssXml([...filmEntries(VIDEOS), ...shippedEntries(logOf([merge(1, "2026-12-15T09:00:00Z", nasty)]), NOW)]);
  assert.doesNotMatch(xml, /<script>|\u0007/);
  assert.match(xml, /&amp;lt;script&amp;gt; &amp;amp;/);
  const dates = [...xml.matchAll(/<pubDate>(.*?)<\/pubDate>/g)].map(([, date]) => Date.parse(date));
  assert.equal(dates.length, VIDEOS.length + 1);
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a));
  const guids = [...xml.matchAll(/<guid[^>]*>(.*?)<\/guid>/g)].map(([, guid]) => guid);
  assert.equal(new Set(guids).size, guids.length);
});
