// One GitHub issue stands for "something is down". It opens on the first real failure, gets a
// comment only when the list of problems changes, and closes itself when everything is back.
import type { Finding } from "./run";

export const ISSUE_TITLE = "Live check: something is down";
const BOT = "github-actions[bot]";

const lines = (findings: readonly Finding[]) => findings.map(({ name, reason }) => `- **${name}**: ${reason}`).join("\n");
const byLevel = (findings: readonly Finding[], level: Finding["level"]) => findings.filter((finding) => finding.level === level);

// Names only: "No new brief for 25 hours" becomes 26 an hour later, and that is not news.
const signature = (findings: readonly Finding[]) => `<!-- live-check: ${byLevel(findings, "problem").map(({ name }) => name).join(" | ")} -->`;

export function summary(findings: readonly Finding[], checked: number): string {
  const problems = byLevel(findings, "problem");
  const notices = byLevel(findings, "notice");
  return [
    problems.length === 0 ? `Nothing is down. ${checked} checks ran.` : `${problems.length} of ${checked} checks failed at every try:\n\n${lines(problems)}`,
    notices.length > 0 && `Worth knowing, the site copes with it by itself:\n\n${lines(notices)}`,
  ].filter(Boolean).join("\n\n");
}

export type OpenIssue = Readonly<{ number: number; title: string; body: string | null; user: Readonly<{ login: string }> | null }>;
export type IssueAction =
  | Readonly<{ kind: "none" }>
  | Readonly<{ kind: "open"; body: string }>
  | Readonly<{ kind: "update"; number: number; body: string; comment: string | null }>
  | Readonly<{ kind: "close"; number: number; comment: string }>;

/** Only an issue this check opened itself counts: anyone can open one with the same title. */
export const ownIssue = (issues: readonly OpenIssue[]) => issues.find((issue) => issue.title === ISSUE_TITLE && issue.user?.login === BOT);

export function issueAction(issues: readonly OpenIssue[], findings: readonly Finding[], checked: number, runUrl: string): IssueAction {
  const issue = ownIssue(issues);
  if (byLevel(findings, "problem").length === 0) {
    return issue ? { kind: "close", number: issue.number, comment: `Everything answers again. [Check](${runUrl})` } : { kind: "none" };
  }
  const text = summary(findings, checked);
  const body = `${text}\n\nThis list is from the [latest check](${runUrl}). The issue closes itself when everything answers again.\n\n${signature(findings)}`;
  if (!issue) return { kind: "open", body };
  const changed = !issue.body?.includes(signature(findings));
  return { kind: "update", number: issue.number, body, comment: changed ? `The list changed.\n\n${text}` : null };
}
