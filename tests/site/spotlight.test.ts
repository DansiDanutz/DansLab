import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { EpisodeSpotlight } from "../../src/components/danslab/EpisodeSpotlight";
import { FIRST_LESSON, SkoolInvite } from "../../src/components/danslab/SkoolInvite";
import {
  NEXT_UP_COUNT,
  embedUrl,
  episodeMeta,
  latestVideo,
  nextUp,
  splitTitle,
  thumbnailUrl,
} from "../../src/lib/spotlight";
import { SKOOL_URL, VIDEOS, mergeVideos, type Video } from "../../src/lib/videos";

function fixture(id: string, published: string, extra: Partial<Video> = {}): Video {
  return { id, title: `Episode ${id}`, published, summary: `Summary of ${id}.`, ...extra };
}

const OLDEST = fixture("oldest00001", "2026-01-01T00:00:00Z");
const NEWEST = fixture("newest00001", "2026-12-02T03:10:30Z", {
  title: "The Boy Who Lied | Animated AI Short Film",
  length: "8:38",
  summary: "A fixture summary for the spotlight.",
});
const MIDDLE_A = fixture("middleA0001", "2026-11-29T00:00:00Z");
const MIDDLE_B = fixture("middleB0001", "2026-11-13T00:00:00Z");
const MIDDLE_C = fixture("middleC0001", "2026-11-08T00:00:00Z");
const UNSORTED: readonly Video[] = [OLDEST, MIDDLE_B, NEWEST, MIDDLE_C, MIDDLE_A];

test("latestVideo picks the newest upload regardless of input order, and is undefined for none", () => {
  assert.equal(latestVideo(UNSORTED)?.id, NEWEST.id);
  assert.equal(latestVideo([]), undefined);
});

test("latestVideo with the live merge falls back to the hand-written list when the feed is empty", () => {
  assert.equal(latestVideo(mergeVideos(VIDEOS, []))?.id, VIDEOS[0].id);
  const feedOnly = fixture("feedOnly001", "2027-01-01T00:00:00Z");
  assert.equal(latestVideo(mergeVideos(VIDEOS, [feedOnly]))?.id, feedOnly.id);
});

test("nextUp returns the next three after the newest, newest first, without mutating the input", () => {
  const before = UNSORTED.map((video) => video.id);
  assert.equal(NEXT_UP_COUNT, 3);
  assert.deepEqual(
    nextUp(UNSORTED).map((video) => video.id),
    [MIDDLE_A.id, MIDDLE_B.id, MIDDLE_C.id],
  );
  assert.deepEqual(UNSORTED.map((video) => video.id), before);
  assert.deepEqual(nextUp([NEWEST]), []);
  assert.deepEqual(nextUp(UNSORTED, -1), []);
});

test("thumbnail and embed urls point at YouTube's image host and the privacy-enhanced player", () => {
  assert.equal(thumbnailUrl("abc", "hqdefault"), "https://i.ytimg.com/vi/abc/hqdefault.jpg");
  assert.equal(embedUrl("abc"), "https://www.youtube-nocookie.com/embed/abc?autoplay=1&rel=0");
  assert.equal(thumbnailUrl("a/b", "mqdefault"), "https://i.ytimg.com/vi/a%2Fb/mqdefault.jpg");
});

test("episodeMeta reads 'Latest episode · date · length' and drops a missing length", () => {
  assert.equal(episodeMeta(NEWEST), "Latest episode · 2 Dec 2026 · 8:38");
  assert.equal(episodeMeta(OLDEST), "Latest episode · 1 Jan 2026");
});

test("splitTitle separates a ' | ' kicker and leaves plain titles alone", () => {
  assert.deepEqual(splitTitle("A | B"), { headline: "A", kicker: "B" });
  assert.deepEqual(splitTitle("No kicker here"), { headline: "No kicker here" });
  assert.deepEqual(splitTitle("Trailing | "), { headline: "Trailing" });
});

test("the spotlight renders the newest episode, its actions and the next three", () => {
  const html = renderToStaticMarkup(createElement(EpisodeSpotlight, { videos: UNSORTED }));
  assert.match(html, /Latest episode · 2 Dec 2026 · 8:38/);
  assert.match(html, /The Boy Who Lied<em class="spot-kicker">Animated AI Short Film<\/em>/);
  assert.match(html, /A fixture summary for the spotlight\./);
  assert.match(html, /aria-label="Play episode: The Boy Who Lied \| Animated AI Short Film"/);
  assert.match(html, /https:\/\/i\.ytimg\.com\/vi\/newest00001\/maxresdefault\.jpg/);
  assert.doesNotMatch(html, /fetchpriority/i, "below the fold on the homepage, so it must not compete with the hero");
  assert.match(html, /href="https:\/\/www\.youtube\.com\/watch\?v=newest00001"[^>]*>Watch now/);
  assert.match(html, /href="\/videos"[^>]*>All (?:<!-- -->)?5(?:<!-- -->)? episodes →/);
  assert.ok(html.includes(`href="${SKOOL_URL}"`), "links to Skool");
  for (const video of [MIDDLE_A, MIDDLE_B, MIDDLE_C]) assert.ok(html.includes(video.title), `${video.id} in next up`);
  assert.ok(!html.includes(OLDEST.title), "only three next-up cards");
  assert.ok(!html.includes("<iframe"), "no embed until play is clicked");
  for (const anchor of html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? []) {
    assert.match(anchor, /rel="noopener noreferrer"/);
  }
});

test("the spotlight renders nothing for an empty list", () => {
  assert.equal(renderToStaticMarkup(createElement(EpisodeSpotlight, { videos: [] })), "");
});

test("the Skool invite links to AiForAll safely, names the first lesson and invents no numbers", () => {
  const html = renderToStaticMarkup(createElement(SkoolInvite, {}));
  assert.match(html, new RegExp(`<a class="skool-cta" href="${SKOOL_URL}" target="_blank" rel="noopener noreferrer">`));
  assert.match(html, /Join AiForAll — free/);
  assert.match(html, /href="\/videos"[^>]*>Watch the films →/);
  assert.ok(html.includes(FIRST_LESSON), "names the first lesson");
  assert.match(html, /<em>build something<\/em>/);
  const visibleText = html.replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, "'");
  const digits = visibleText.replace(/§ \d{2}|\b0[1-3]\b/g, "").match(/\d/g);
  assert.equal(digits, null, "no member counts, prices or stats in the copy");
  assert.doesNotMatch(visibleText, /members|testimonial|★/i);
});
