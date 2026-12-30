import { failureKind } from "../../src/lib/status";
import type { Check, Fetcher } from "./checks";

export type Finding = Readonly<{ name: string; level: Check["level"]; reason: string }>;

// A deploy or a restart is over within minutes. Only what fails at every try is reported.
export const RETRY_WAITS_MS: readonly number[] = [30_000, 120_000];
const AT_ONCE = 8;

async function runOnce(check: Check, fetcher: Fetcher): Promise<Finding | null> {
  const reason = await check.run(fetcher).catch((error: unknown) =>
    failureKind(error) === "timeout" ? "No answer in time" : "Unreachable",
  );
  return reason === null ? null : { name: check.name, level: check.level, reason };
}

async function runAll(checks: readonly Check[], fetcher: Fetcher): Promise<Map<Check, Finding>> {
  const failed = new Map<Check, Finding>();
  const queue = [...checks];
  const worker = async () => {
    for (let check = queue.shift(); check; check = queue.shift()) {
      const finding = await runOnce(check, fetcher);
      if (finding) failed.set(check, finding);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return failed;
}

type RunOptions = Readonly<{ fetcher?: Fetcher; waits?: readonly number[] }>;

/** Runs every check, then tries the failed ones again after each wait. */
export async function findProblems(checks: readonly Check[], { fetcher = fetch, waits = RETRY_WAITS_MS }: RunOptions = {}): Promise<readonly Finding[]> {
  let failed = await runAll(checks, fetcher);
  for (const wait of waits) {
    if (failed.size === 0) break;
    await new Promise((resolve) => setTimeout(resolve, wait));
    failed = await runAll([...failed.keys()], fetcher);
  }
  // In the order of the checks, so that the same problems always read the same.
  return checks.flatMap((check) => failed.get(check) ?? []);
}
