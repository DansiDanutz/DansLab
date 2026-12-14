import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// .env.example must only document keys that code in this repo actually reads.
// It used to list ~40 keys from the removed video pipeline (PR 69).
const CODE_DIRS = ["src", "scripts", "packages/openclaw-logger/src", "packages/openclaw-logger/scripts"];
const SKIP_DIRS = new Set(["node_modules"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs|js|sh)$/.test(name)) out.push(p);
  }
  return out;
}

function exampleKeys(): string[] {
  const keys = new Set<string>();
  for (const line of readFileSync(".env.example", "utf8").split("\n")) {
    const m = /^#?\s*([A-Z][A-Z0-9_]+)=/.exec(line.trim());
    if (m) keys.add(m[1]);
  }
  return [...keys];
}

test(".env.example lists keys", () => {
  assert.ok(exampleKeys().length > 0);
});

test("every key in .env.example is read somewhere in the code", () => {
  const code = CODE_DIRS.flatMap((d) => walk(d)).map((f) => readFileSync(f, "utf8")).join("\n");
  const unused = exampleKeys().filter((key) => !new RegExp(`\\b${key}\\b`).test(code));
  assert.deepEqual(unused, [], `keys in .env.example that no code reads: ${unused.join(", ")}`);
});
