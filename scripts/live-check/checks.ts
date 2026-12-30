// What the scheduled live check looks at. The repository and its issues are public: a problem is
// described with a name visitors already see and a fixed sentence, never with what a server sent.
import { PRODUCTS } from "../../src/lib/danslab-data";
import { feedTimeout } from "../../src/lib/feed-timeout";
import { ROADMAP_SOURCE, parseRoadmap } from "../../src/lib/roadmap";
import { SITE_URL } from "../../src/lib/site";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { classifyResponse, isExternalHref } from "../../src/lib/status";
import { TASKS_PUBLIC_KEY, TASKS_URL } from "../../src/lib/tasks/config";
import { fetchTradingTipsHistory, isHistoryStale } from "../../src/lib/trading-tips-history";
import { fetchChannelVideos } from "../../src/lib/youtube-feed";

const TIMEOUT_MS = 20_000;
const ROADMAP_LATE_HOURS = 48; // it is published every morning
const USER_AGENT = "DansLab-LiveCheck/1.0 (+https://danslab.vercel.app/status)";

export type Fetcher = typeof fetch;
/** Resolves to what is wrong, or null when all is well. */
export type Check = Readonly<{
  name: string;
  /** "notice": the site copes by itself, so it is mentioned but opens no issue. */
  level: "problem" | "notice";
  run: (fetcher: Fetcher) => Promise<string | null>;
}>;

const read = (fetcher: Fetcher, url: string, headers: Record<string, string> = {}) =>
  fetcher(url, { headers: { "user-agent": USER_AGENT, ...headers }, signal: feedTimeout(TIMEOUT_MS) });

/** For servers that are not this site: a login wall or a bot shield still proves they answer. */
async function answers(fetcher: Fetcher, url: string, headers?: Record<string, string>): Promise<string | null> {
  const response = await read(fetcher, url, headers);
  await response.body?.cancel();
  // Slowness is measured on /status; here only a missing or failing page counts.
  const { state, reason } = classifyResponse(response.status, 0);
  return state === "up" ? null : reason;
}

export const pageCheck = (path: string): Check => ({
  name: `Page ${path}`,
  level: "problem",
  run: async (fetcher) => {
    const response = await read(fetcher, `${SITE_URL}${path}`);
    const html = await response.text();
    if (response.status !== 200) return `Page error ${response.status}`;
    return /<main[\s>]/.test(html) && html.includes("</html>") ? null : "The page came back incomplete";
  },
});

/** The private report has to stay behind its login: anything but 401 is a problem. */
const auditCheck: Check = {
  name: "Page /audit",
  level: "problem",
  run: async (fetcher) => {
    const response = await read(fetcher, `${SITE_URL}/audit`);
    await response.body?.cancel();
    return response.status === 401 ? null : `Expected the login (401), got ${response.status}`;
  },
};

// A product's front page can load while the server behind its sign-in is down.
const SIGN_INS = [
  { name: "Ad NOW sign-in", url: "https://ad-semeclaw.vercel.app/api/advertiser/auth/config" },
  { name: "Zmarty member area", url: "https://app.zmarty.me/login" },
] as const;

const productChecks: readonly Check[] = [
  ...PRODUCTS.filter((product) => isExternalHref(product.href)).map(({ name, href }) => ({ name, url: href })),
  ...SIGN_INS,
].map(({ name, url }) => ({ name: `Product ${name}`, level: "problem", run: (fetcher) => answers(fetcher, url) }));

const hoursSince = (iso: string, now: number) => Math.floor((now - Date.parse(iso)) / 3_600_000);

const feedChecks: readonly Check[] = [
  {
    name: "Feed trading tips (/history)",
    level: "problem",
    run: async (fetcher) => {
      const result = await fetchTradingTipsHistory(fetcher);
      if (result.feedSource === "empty-fallback") return "The feed cannot be read";
      const { updatedAt } = result.payload;
      if (updatedAt === null) return "The feed does not say when it was updated";
      return isHistoryStale(result) ? `No new brief for ${hoursSince(updatedAt, Date.now())} hours` : null;
    },
  },
  {
    name: "Feed OpenPoker roadmap (/OpenPoker-roadmap)",
    level: "problem",
    run: async (fetcher) => {
      const response = await read(fetcher, ROADMAP_SOURCE);
      if (!response.ok) return `Feed error ${response.status}`;
      const roadmap = parseRoadmap(await response.json().catch(() => null));
      if (roadmap === null) return "The feed is not in the expected shape";
      const hours = hoursSince(roadmap.generatedAt, Date.now());
      return hours > ROADMAP_LATE_HOURS ? `No update for ${hours} hours` : null;
    },
  },
  {
    name: "Feed trading ledger (/viewer.html)",
    level: "problem",
    run: async (fetcher) => {
      const page = await read(fetcher, `${SITE_URL}/viewer.html`);
      const html = await page.text();
      // The page carries its own feed address and public key, so the check asks what a visitor asks.
      const url = html.match(/PUBLIC_URL='(https:\/\/[^']+)'/)?.[1];
      const key = html.match(/PUBLIC_ANON='([^']+)'/)?.[1];
      if (!page.ok || !url || !key) return "The page does not name its feed";
      const feed = await read(fetcher, url, { apikey: key, authorization: `Bearer ${key}` });
      await feed.body?.cancel();
      return feed.ok ? null : `Feed error ${feed.status}`;
    },
  },
  {
    name: "Feed tasks sign-in (/tasks)",
    level: "problem",
    run: async (fetcher) => {
      const response = await read(fetcher, `${TASKS_URL}/auth/v1/health`, { apikey: TASKS_PUBLIC_KEY });
      await response.body?.cancel();
      return response.ok ? null : `Sign-in error ${response.status}`;
    },
  },
  {
    // The pages fall back to the hand-written episode list, and YouTube fails for a while now and then.
    name: "Feed YouTube uploads",
    level: "notice",
    run: async (fetcher) => ((await fetchChannelVideos({ fetchImpl: fetcher })).length > 0 ? null : "The feed cannot be read"),
  },
  {
    // The page explains it and tries again within the hour.
    name: "Feed ship log (/shipped)",
    level: "notice",
    run: async (fetcher) => {
      const html = await (await read(fetcher, `${SITE_URL}/shipped`)).text();
      return html.includes('class="ship-unavailable"') ? "The page says that GitHub did not answer" : null;
    },
  },
];

/** Every address in the live sitemap, so new product and film pages are covered without a change here. */
export function sitemapPaths(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap(([, url]) =>
    url === SITE_URL ? ["/"] : url.startsWith(`${SITE_URL}/`) ? [url.slice(SITE_URL.length)] : [],
  );
}

const sitemapCheck: Check = {
  name: "Page /sitemap.xml",
  level: "problem",
  run: async (fetcher) => {
    const response = await read(fetcher, `${SITE_URL}/sitemap.xml`);
    if (!response.ok) return `Page error ${response.status}`;
    return sitemapPaths(await response.text()).length > 0 ? null : "The sitemap lists no pages";
  },
};

export async function allChecks(fetcher: Fetcher = fetch): Promise<readonly Check[]> {
  const listed = await read(fetcher, `${SITE_URL}/sitemap.xml`).then((response) => response.text()).then(sitemapPaths).catch(() => []);
  const paths = new Set<string>([...SITE_PAGES.map((page) => page.href), ...listed]);
  return [...[...paths].map(pageCheck), auditCheck, sitemapCheck, ...feedChecks, ...productChecks];
}
