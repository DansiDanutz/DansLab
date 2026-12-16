import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";

import { formatUtcTime } from "../../src/lib/utc-time";

test("times are shown in UTC and say so", () => {
  assert.equal(formatUtcTime("2026-12-16T04:05:00Z"), "16 Dec, 04:05 UTC");
  assert.equal(formatUtcTime("2026-12-16T04:05:00Z", { withYear: true }), "16 Dec 2026, 04:05 UTC");
  assert.equal(formatUtcTime("2026-12-16T01:30:00+02:00"), "15 Dec, 23:30 UTC");
});

test("a missing or malformed time shows the fallback", () => {
  assert.equal(formatUtcTime(null), "—");
  assert.equal(formatUtcTime("not a date"), "—");
  assert.equal(formatUtcTime(undefined, { fallback: "Not synced yet" }), "Not synced yet");
});

// The server runs in UTC and visitors do not. Different text on each side is what broke
// hydration on /history (React error 418), so render the view in two time zones.
test("the history page renders the same text whatever the visitor's time zone", () => {
  const render = (timeZone: string) =>
    execFileSync(process.execPath, ["--import", "tsx", "tests/site/helpers/render-history.ts"], {
      encoding: "utf8",
      env: { ...process.env, TZ: timeZone },
    });
  const utc = render("UTC");
  assert.match(utc, /19:00 UTC/);
  assert.equal(render("Europe/Bucharest"), utc);
  assert.equal(render("America/Los_Angeles"), utc);
});
