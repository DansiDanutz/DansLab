// Is the live site, or a product it links to, down? Run with `npm run live-check`.
// .github/workflows/live-check.yml runs it every hour with `--issue`, which keeps one GitHub issue
// up to date. That issue is the alarm, so a run with problems still ends green: a red run would
// send an email every hour for as long as a product is down. Without `--issue`, problems exit 1.
import { appendFileSync } from "node:fs";

import { allChecks } from "./checks";
import { ISSUE_TITLE, issueAction, summary, type OpenIssue } from "./report";
import { findProblems } from "./run";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

async function github<T>(method: string, path: string, body?: object): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${env("GITHUB_REPOSITORY")}${path}`, {
    method,
    headers: { authorization: `Bearer ${env("GITHUB_TOKEN")}`, accept: "application/vnd.github+json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${method} ${path}`);
  return response.json() as Promise<T>;
}

async function main() {
  const checks = await allChecks();
  const findings = await findProblems(checks);
  const text = summary(findings, checks.length);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);

  if (!process.argv.includes("--issue")) {
    process.exitCode = findings.some((finding) => finding.level === "problem") ? 1 : 0;
    return;
  }
  const runUrl = `https://github.com/${env("GITHUB_REPOSITORY")}/actions/runs/${env("GITHUB_RUN_ID")}`;
  const issues = await github<OpenIssue[]>("GET", "/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100");
  const action = issueAction(issues, findings, checks.length, runUrl);
  if (action.kind === "open") {
    await github("POST", "/issues", { title: ISSUE_TITLE, body: action.body, assignees: [env("GITHUB_REPOSITORY_OWNER")] });
  } else if (action.kind === "update") {
    await github("PATCH", `/issues/${action.number}`, { body: action.body });
    if (action.comment) await github("POST", `/issues/${action.number}/comments`, { body: action.comment });
  } else if (action.kind === "close") {
    await github("POST", `/issues/${action.number}/comments`, { body: action.comment });
    await github("PATCH", `/issues/${action.number}`, { state: "closed", state_reason: "completed" });
  }
}

void main();
