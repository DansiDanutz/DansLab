import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { feedTimeout } from "../../src/lib/feed-timeout";
import { fetchShipLog } from "../../src/lib/shiplog";
import { fetchTradingTipsHistory } from "../../src/lib/trading-tips-history";
import { fetchChannelVideos } from "../../src/lib/youtube-feed";
import { getYoutubeStats } from "../../src/lib/youtube-stats";

// A server that accepts the connection and never answers used to hang a visit to /history,
// and would hang the build for the pages rendered there.
const realFetch = globalThis.fetch;
const realError = console.error;
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
  requested.length = 0;
});

test("the limit ends a request that is never answered", async () => {
  const signal = feedTimeout(5);
  assert.equal(signal.aborted, false);
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(signal.reason?.name, "TimeoutError");
});

const requested: string[] = [];

// Enough of GitHub for the ship log to go on and ask for releases; every other server is down.
function answer(url: string): Response {
  if (url.includes("/search/issues")) {
    const repository_url = "https://api.github.com/repos/DansiDanutz/DansLab";
    const merged_at = new Date(Date.now() - 1000).toISOString();
    const html_url = "https://github.com/DansiDanutz/DansLab/pull/1";
    return Response.json({ total_count: 1, items: [{ number: 1, title: "One", html_url, repository_url, pull_request: { merged_at } }] });
  }
  if (url.includes("/users/")) return Response.json([{ full_name: "DansiDanutz/DansLab", name: "DansLab", private: false }]);
  return new Response("{}", { status: 503 });
}

const readers: Record<string, () => Promise<unknown>> = {
  "the ship log": async () => {
    await fetchShipLog();
    assert.ok(requested.some((url) => url.endsWith("/releases/latest")), "the releases were not reached");
  },
  "the trading tips": () => fetchTradingTipsHistory(),
  "the YouTube feed": () => fetchChannelVideos({ retryDelayMs: 0 }),
  "the YouTube numbers": () => getYoutubeStats(),
};

for (const [name, read] of Object.entries(readers)) {
  test(`every request for ${name} has a time limit`, async () => {
    const limits: boolean[] = [];
    console.error = () => {};
    globalThis.fetch = async (input, init) => {
      requested.push(String(input));
      limits.push(init?.signal instanceof AbortSignal);
      return answer(String(input));
    };
    await read();
    assert.ok(limits.length > 0, "nothing was requested");
    assert.ok(limits.every(Boolean), "a request could wait forever");
  });
}
