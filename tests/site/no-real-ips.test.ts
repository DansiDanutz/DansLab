import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Regression guard: this repository is public, so no tracked file may hold a routable IPv4
// address. The fleet's droplet IPs were exposed on /story and /lab before 2026-07-05, and in
// the fleet notes and a SQL seed until 2026-12-16. Loopback is the only allowed literal.
const IPV4 = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g;
const ALLOWED = new Set(["127.0.0.1", "0.0.0.0"]);
const TEXT_FILE = /\.(tsx?|mts|mjs|js|css|html|md|mdx|json|sql|sh|ps1|ya?ml|txt)$/;
const GENERATED = /(^|\/)package-lock\.json$/;

function trackedTextFiles(): readonly string[] {
  const listed = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" });
  return listed.split("\0").filter((file) => TEXT_FILE.test(file) && !GENERATED.test(file));
}

function realAddresses(text: string): readonly string[] {
  return [...text.matchAll(IPV4)]
    .map(([ip]) => ip)
    .filter((ip) => !ALLOWED.has(ip) && ip.split(".").every((octet) => Number(octet) <= 255));
}

test("no routable IPv4 literals in any tracked file", () => {
  const files = trackedTextFiles();
  assert.ok(files.includes("docs/archive/SYSTEM.md"), "the scan must reach the docs");
  assert.ok(files.includes("src/app/lab/page.tsx"), "the scan must reach the site");
  const offenders = files.flatMap((file) => realAddresses(readFileSync(file, "utf8")).map(() => file));
  assert.deepEqual(offenders, []);
});
