import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

// Tailwind 4 and ESLint 10 both came in as dependabot bumps first (#51, #72) and
// broke the build, because each needs a config change, not just a version change.
// These checks keep the migrated setup from drifting back.

const ROOT = process.cwd();
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies } as Record<string, string>;

// Vercel picks the newest Node that "engines" allows, over its own project setting. An open
// range moved production to a new major by itself while CI kept testing an older one.
test("CI tests the Node version production runs, and a new major needs a change here", () => {
  const major = Number(readFileSync(join(ROOT, ".nvmrc"), "utf8"));
  assert.equal(pkg.engines.node, `>=22 <${major + 1}`);

  const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  const setups = ci.match(/uses: actions\/setup-node@/g) ?? [];
  assert.ok(setups.length > 0);
  assert.equal((ci.match(/node-version-file: "\.nvmrc"/g) ?? []).length, setups.length);
});

test("Tailwind 4 is set up CSS-first through @tailwindcss/postcss", async () => {
  assert.match(deps.tailwindcss, /^\^?4\./);
  assert.ok(deps["@tailwindcss/postcss"], "@tailwindcss/postcss is a dependency");
  assert.equal(deps.autoprefixer, undefined, "Tailwind 4 prefixes itself; autoprefixer is not needed");

  const { default: postcssConfig } = await import(join(ROOT, "postcss.config.mjs"));
  assert.deepEqual(Object.keys(postcssConfig.plugins), ["@tailwindcss/postcss"]);

  const jsConfigs = readdirSync(ROOT).filter((name) => /^tailwind\.config\./.test(name));
  assert.deepEqual(jsConfigs, [], "the theme lives in globals.css, not a JS config");

  const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
  assert.match(css, /^@import "tailwindcss";/);
  assert.doesNotMatch(css, /@tailwind (base|components|utilities)/);
});

test("compiled CSS keeps the Tailwind v3 look the site was designed with", async () => {
  const from = join(ROOT, "src/app/globals.css");
  const result = await postcss([tailwind({ base: ROOT })]).process(readFileSync(from, "utf8"), { from });
  const out = result.css;

  // Theme colours from the old tailwind.config.ts still generate utilities.
  assert.match(out, /--color-border:\s*hsl\(var\(--border\)\)/);
  // font-mono is the system mono stack, not the site's JetBrains Mono (--font-mono in fonts.css).
  assert.match(out, /\.font-mono\s*\{\s*font-family:\s*ui-monospace/);
  // v3 preflight defaults that v4 changed.
  assert.match(out, /border-color:\s*var\(--color-gray-200, currentcolor\)/);
  assert.match(out, /input::placeholder[\s\S]*?color:\s*#9ca3af/);
  assert.match(out, /button:not\(:disabled\)[\s\S]*?cursor:\s*pointer/);
});

test("ESLint 10 uses the flat config", () => {
  assert.match(deps.eslint, /^\^?10\./);
  assert.ok(existsSync(join(ROOT, "eslint.config.mjs")), "eslint.config.mjs exists");
  for (const legacy of [".eslintrc", ".eslintrc.json", ".eslintrc.js", ".eslintrc.cjs", ".eslintrc.yml"]) {
    assert.equal(existsSync(join(ROOT, legacy)), false, `${legacy} is ignored by ESLint 10; remove it`);
  }
  assert.equal(pkg.scripts.lint, "eslint .", "next lint is deprecated and reads .eslintrc");
});

test("React Compiler hook rules stay at their default severity", () => {
  // set-state-in-effect was briefly downgraded to warn during the ESLint 10 bump;
  // the five spots it flagged are fixed, so it must not be relaxed again.
  const config = readFileSync(join(ROOT, "eslint.config.mjs"), "utf8");
  assert.doesNotMatch(config, /react-hooks\/[\w-]+"\s*:\s*"(warn|off)"/);
});
