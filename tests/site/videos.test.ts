import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { VideoCard } from "../../src/components/danslab/VideoCard";
import { SKOOL_URL, VIDEOS, mergeVideos, newestFirst, skoolPost, type Video } from "../../src/lib/videos";
import { fetchChannelVideos, parseFeed, summarize } from "../../src/lib/youtube-feed";

const SAMPLE: Video = {
  id: "abc123DEF45",
  title: "The Sample",
  published: "2026-12-01T10:00:00Z",
  length: "1:00",
  summary: "A short summary.",
};

function renderCard(video: Video, latest = false): string {
  return renderToStaticMarkup(createElement(VideoCard, { video, latest }));
}

test("lists all 16 channel videos with unique YouTube ids, dates, lengths and summaries", () => {
  assert.equal(VIDEOS.length, 16);
  assert.equal(new Set(VIDEOS.map((video) => video.id)).size, VIDEOS.length);
  for (const video of VIDEOS) {
    assert.match(video.id, /^[\w-]{11}$/, `${video.id} is not a YouTube id`);
    assert.ok(video.title.trim(), `${video.id} has no title`);
    assert.ok(!Number.isNaN(Date.parse(video.published)), `${video.id} has a bad date`);
    assert.match(video.length ?? "", /^\d{1,2}(:\d{2}){1,2}$/, `${video.id} has a bad length`);
    assert.ok(video.summary.length > 40, `${video.id} has no real summary`);
  }
});

test("the hand-written list is already newest first", () => {
  assert.deepEqual(
    VIDEOS.map((video) => video.id),
    newestFirst(VIDEOS).map((video) => video.id),
  );
});

test("a feed-only upload is added on top, and hand-written entries win over the feed", () => {
  const newer: Video = { ...SAMPLE, id: "newUpload01", published: "2027-01-01T00:00:00Z", summary: "from feed" };
  const duplicate: Video = { ...VIDEOS[0], summary: "feed text" };
  const merged = mergeVideos(VIDEOS, [newer, duplicate]);
  assert.equal(merged.length, VIDEOS.length + 1);
  assert.equal(merged[0].id, "newUpload01");
  assert.equal(merged.find((video) => video.id === VIDEOS[0].id)?.summary, VIDEOS[0].summary);
});

test("the feed parser reads id, title, date and a summary, decoding entities", () => {
  const xml = `<feed><title>DansLab</title><published>2019-05-28T10:20:06+00:00</published>
    <entry><yt:videoId>abc123DEF45</yt:videoId><title>Ships &amp; Agents</title>
    <published>2026-12-02T03:10:30+00:00</published>
    <media:group><media:description>▶ Previous video: https://youtu.be/x

The real summary &quot;here&quot;.

More text.</media:description></media:group></entry>
    <entry><title>No id</title></entry></feed>`;
  assert.deepEqual(parseFeed(xml), [
    { id: "abc123DEF45", title: "Ships & Agents", published: "2026-12-02T03:10:30+00:00", summary: 'The real summary "here".' },
  ]);
});

test("a long description is cut at a sentence", () => {
  const long = `${"One sentence that keeps going on. ".repeat(12)}`;
  const summary = summarize(long);
  assert.ok(summary.length <= 240);
  assert.ok(summary.endsWith("."));
});

test("a card shows a poster to play, date, summary and the YouTube and Skool links", () => {
  const html = renderCard(SAMPLE);
  assert.match(html, /<button[^>]*aria-label="Play episode: The Sample"/);
  assert.match(html, /<img[^>]*src="https:\/\/i\.ytimg\.com\/vi\/abc123DEF45\/sddefault\.jpg"/);
  assert.match(html, /<img[^>]*loading="lazy"/);
  assert.match(html, /1 Dec 2026/);
  assert.match(html, /A short summary\./);
  assert.match(html, /href="https:\/\/www\.youtube\.com\/watch\?v=abc123DEF45"/);
  assert.ok(html.includes(`href="${SKOOL_URL}"`));
  assert.match(html, /Copy for Skool/);
  assert.doesNotMatch(html, /Latest/);
});

test("the newest card is marked Latest and loads a sharp poster at once", () => {
  const html = renderCard(SAMPLE, true);
  assert.match(html, /Latest/);
  assert.match(html, /\/abc123DEF45\/sddefault\.jpg 640w, [^"]*\/abc123DEF45\/maxresdefault\.jpg 1280w/);
  assert.match(html, /fetchpriority="high"/i);
  assert.doesNotMatch(html, /loading="lazy"/);
});

test("no YouTube player loads until a visitor presses play", () => {
  assert.doesNotMatch(renderCard(SAMPLE) + renderCard(SAMPLE, true), /<iframe/);
});

test("the Skool post carries the title, summary and watch link", () => {
  assert.equal(skoolPost(SAMPLE), "The Sample\n\nA short summary.\n\nWatch: https://www.youtube.com/watch?v=abc123DEF45");
});

const FEED_XML = `<feed><entry><yt:videoId>abc123DEF45</yt:videoId><title>The Sample</title>
  <published>2026-12-01T10:00:00Z</published></entry></feed>`;

function feedAnswering(...statuses: readonly number[]) {
  const calls: number[] = [];
  const fetchImpl = async () => {
    const status = statuses[Math.min(calls.length, statuses.length - 1)];
    calls.push(status);
    return new Response(status === 200 ? FEED_XML : "busy", { status });
  };
  return { calls, fetchImpl };
}

test("one hiccup from YouTube is retried, so the newest episode does not vanish for an hour", async () => {
  const { calls, fetchImpl } = feedAnswering(503, 200);
  const videos = await fetchChannelVideos({ fetchImpl, retryDelayMs: 0 });
  assert.deepEqual(videos.map((video) => video.id), ["abc123DEF45"]);
  assert.deepEqual(calls, [503, 200]);
});

test("a feed that stays down returns nothing after one retry, and a 404 is not retried", async (t) => {
  t.mock.method(console, "error", () => undefined);
  const down = feedAnswering(503);
  assert.deepEqual(await fetchChannelVideos({ fetchImpl: down.fetchImpl, retryDelayMs: 0 }), []);
  assert.equal(down.calls.length, 2);
  const gone = feedAnswering(404);
  assert.deepEqual(await fetchChannelVideos({ fetchImpl: gone.fetchImpl, retryDelayMs: 0 }), []);
  assert.equal(gone.calls.length, 1);
});
