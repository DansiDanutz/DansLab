import assert from "node:assert/strict";
import { test } from "node:test";

import { allChecks, pageCheck, sitemapPaths, type Check, type Fetcher } from "../../scripts/live-check/checks";
import { ISSUE_TITLE, issueAction, type OpenIssue } from "../../scripts/live-check/report";
import { findProblems, type Finding } from "../../scripts/live-check/run";

const PAGE = "<html><body><main>Hello</main></body></html>";
const answer = (body: string, status = 200): Fetcher => async () => new Response(body, { status });
const named = async (name: string, fetcher: Fetcher) => {
  const check = (await allChecks(fetcher)).find((entry) => entry.name === name);
  assert.ok(check, `there is a check named ${name}`);
  return check;
};

test("pages come from the menu and from the live sitemap, each once", async () => {
  const xml = "<loc>https://danslab.vercel.app</loc><loc>https://danslab.vercel.app/products/nervix</loc><loc>https://elsewhere.example/x</loc>";
  assert.deepEqual(sitemapPaths(xml), ["/", "/products/nervix"]);
  const names = (await allChecks(answer(xml))).map((check) => check.name);
  assert.ok(names.includes("Page /products/nervix"));
  assert.ok(names.includes("Page /tasks"), "a menu page that the sitemap leaves out");
  assert.equal(new Set(names).size, names.length);
});

test("without a sitemap the menu pages are still checked", async () => {
  const names = (await allChecks(async () => { throw new Error("down"); })).map((check) => check.name);
  assert.ok(names.includes("Page /history"));
});

test("a page is fine only when it answers 200 with its content", async () => {
  assert.equal(await pageCheck("/lab").run(answer(PAGE)), null);
  assert.equal(await pageCheck("/lab").run(answer(PAGE, 500)), "Page error 500");
  assert.match((await pageCheck("/lab").run(answer("<html>"))) ?? "", /incomplete/);
});

test("the audit page is a problem as soon as it opens without a login", async () => {
  const check = await named("Page /audit", answer(""));
  assert.equal(await check.run(answer("", 401)), null);
  assert.match((await check.run(answer(PAGE))) ?? "", /got 200/);
});

test("a product behind a bot shield is up, a failing sign-in server is not", async () => {
  const check = await named("Product Ad NOW sign-in", answer(""));
  assert.equal(await check.run(answer("", 403)), null);
  assert.equal(await check.run(answer("secret stack trace", 502)), "Server error 502");
});

test("a roadmap nobody has updated for two days is a problem", async () => {
  const check = await named("Feed OpenPoker roadmap (/OpenPoker-roadmap)", answer(""));
  const feed = (hours: number) => answer(JSON.stringify({ generated_at: new Date(Date.now() - hours * 3_600_000).toISOString(), totals: {} }));
  assert.equal(await check.run(feed(30)), null);
  assert.match((await check.run(feed(60))) ?? "", /60 hours/);
  assert.match((await check.run(answer("not json"))) ?? "", /shape/);
});

test("a brief failure is not reported, a lasting one is, in the order of the checks", async () => {
  let blips = 0;
  let healthyRuns = 0;
  const check = (name: string, run: Check["run"]): Check => ({ name, level: "problem", run });
  const findings = await findProblems([
    check("down", async () => { throw new TypeError("fetch failed: internal.host"); }),
    check("blip", async () => (blips++ === 0 ? "Server error 503" : null)),
    check("healthy", async () => { healthyRuns++; return null; }),
    check("slow", async () => { throw new DOMException("x", "TimeoutError"); }),
  ], { waits: [0, 0] });
  assert.deepEqual(findings, [
    { name: "down", level: "problem", reason: "Unreachable" },
    { name: "slow", level: "problem", reason: "No answer in time" },
  ]);
  assert.equal(healthyRuns, 1);
});

const RUN = "https://github.com/x/y/actions/runs/1";
const down = (name: string, reason = "Server error 502"): Finding => ({ name, level: "problem", reason });
const notice: Finding = { name: "Feed YouTube uploads", level: "notice", reason: "The feed cannot be read" };
const issue = (body: string, login = "github-actions[bot]"): OpenIssue => ({ number: 7, title: ISSUE_TITLE, body, user: { login } });
const openedBody = (findings: readonly Finding[]) => {
  const action = issueAction([], findings, 50, RUN);
  assert.equal(action.kind, "open");
  return action.kind === "open" ? action.body : "";
};

test("the first real failure opens one issue; a notice alone does not", () => {
  assert.match(openedBody([down("Product Ad NOW sign-in"), notice]), /Ad NOW sign-in\*\*: Server error 502[\s\S]*YouTube/);
  assert.equal(issueAction([], [notice], 50, RUN).kind, "none");
});

test("the issue gets a comment only when another thing breaks or recovers", () => {
  const issues = [issue(openedBody([down("A", "No new brief for 25 hours")]))];
  const same = issueAction(issues, [down("A", "No new brief for 26 hours")], 50, RUN);
  assert.ok(same.kind === "update" && same.comment === null && same.body.includes("26 hours"));
  const more = issueAction(issues, [down("A"), down("B")], 50, RUN);
  assert.ok(more.kind === "update" && more.comment?.includes("B"));
});

test("the issue closes when everything is back, and a stranger's issue is left alone", () => {
  const body = openedBody([down("A")]);
  assert.equal(issueAction([issue(body)], [], 50, RUN).kind, "close");
  assert.equal(issueAction([issue(body, "someone")], [], 50, RUN).kind, "none");
  assert.equal(issueAction([issue(body, "someone")], [down("A")], 50, RUN).kind, "open");
});
