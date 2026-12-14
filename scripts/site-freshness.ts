// Weekly freshness check for danslab.vercel.app: run with `npm run freshness`.
// Deterministic, no model calls. Prints what is stale and exits 1 when anything needs work:
//  - a site page or product link that does not answer 200
//  - a YouTube upload that has no hand-written entry in src/lib/videos.ts
//  - a production deploy older than the latest commit on main
import { execFileSync } from "node:child_process";

import { PRODUCTS } from "../src/lib/danslab-data";
import { SITE_PAGES } from "../src/lib/site-nav";
import { VIDEOS } from "../src/lib/videos";
import { fetchChannelVideos } from "../src/lib/youtube-feed";

const SITE = "https://danslab.vercel.app";
const TIMEOUT_MS = 20_000;

type Problem = { kind: string; detail: string };

async function status(url: string): Promise<number> {
  try {
    const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.status;
  } catch {
    return 0;
  }
}

async function brokenLinks(): Promise<Problem[]> {
  const targets = [
    ...SITE_PAGES.map((page) => ({ kind: "page", url: `${SITE}${page.href}` })),
    ...PRODUCTS.filter((product) => product.href.startsWith("http")).map((product) => ({
      kind: `product ${product.name}`,
      url: product.href,
    })),
  ];
  const results = await Promise.all(targets.map(async (target) => ({ ...target, code: await status(target.url) })));
  return results
    .filter((result) => result.code !== 200)
    .map((result) => ({ kind: result.kind, detail: `${result.url} answered ${result.code || "no response"}` }));
}

async function unlistedVideos(): Promise<Problem[]> {
  const listed = new Set(VIDEOS.map((video) => video.id));
  const feed = await fetchChannelVideos();
  if (feed.length === 0) return [{ kind: "youtube", detail: "channel feed could not be read" }];
  return feed
    .filter((video) => !listed.has(video.id))
    .map((video) => ({ kind: "new video", detail: `${video.id} ${video.published.slice(0, 10)} "${video.title}"` }));
}

async function staleDeploy(): Promise<Problem[]> {
  const html = await fetch(SITE).then((response) => response.text()).catch(() => "");
  // The footer links the deployed commit; read it from that link, not the surrounding text.
  const live = html.match(/github\.com\/DansiDanutz\/DansLab\/commit\/([0-9a-f]{7})/)?.[1];
  const main = execFileSync("git", ["ls-remote", "origin", "refs/heads/main"], { encoding: "utf8" }).slice(0, 7);
  if (!live) return [{ kind: "deploy", detail: "could not read the live commit from the footer" }];
  return live === main ? [] : [{ kind: "deploy", detail: `live is ${live}, main is ${main}` }];
}

async function main() {
  const problems = (await Promise.all([brokenLinks(), unlistedVideos(), staleDeploy()])).flat();
  for (const problem of problems) console.log(`STALE  ${problem.kind}: ${problem.detail}`);
  console.log(problems.length === 0 ? "OK  everything is current" : `${problems.length} item(s) need attention`);
  process.exitCode = problems.length === 0 ? 0 : 1;
}

void main();
