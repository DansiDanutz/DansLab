import assert from "node:assert/strict";
import { test } from "node:test";

import { PRODUCTS } from "../../src/lib/danslab-data";
import { filmJsonLd, isoDuration, jsonLdText, productJsonLd, siteJsonLd, videosJsonLd } from "../../src/lib/structured-data";
import { VIDEOS } from "../../src/lib/videos";

type Node = Record<string, unknown>;
const graph = (data: unknown) => (data as { "@graph": Node[] })["@graph"];

test("data cannot close the script element it is written into", () => {
  const text = jsonLdText({ name: "</script><script>alert(1)</script>" });
  assert.doesNotMatch(text, /</);
  assert.equal(JSON.parse(text).name, "</script><script>alert(1)</script>");
});

test("the lab, its founder and its site refer to each other", () => {
  const nodes = graph(siteJsonLd());
  const ids = new Set(nodes.map((node) => node["@id"]));
  const [lab, , site] = nodes;
  assert.ok(ids.has((lab.founder as Node)["@id"]));
  assert.ok(ids.has((site.publisher as Node)["@id"]));
});

test("a product page describes the product and its place on the site, with no invented rating or price", () => {
  for (const product of PRODUCTS) {
    const data = productJsonLd(product, `/products/${product.id}`);
    const [item, crumbs] = graph(data);
    assert.equal(item.name, product.name);
    assert.match(String(item.url), /^https:\/\//);
    assert.equal((crumbs.itemListElement as Node[]).length, 3);
    assert.doesNotMatch(jsonLdText(data), /aggregateRating|"offers"|"review"/);
  }
});

test("lengths become ISO 8601 durations, and anything else is left out", () => {
  assert.equal(isoDuration("14:47"), "PT14M47S");
  assert.equal(isoDuration("1:02:03"), "PT1H2M3S");
  assert.equal(isoDuration("soon"), undefined);
  assert.equal(isoDuration(undefined), undefined);
});

test("every film has what a video result needs, and the list points to its page", () => {
  const films = [...VIDEOS, { id: "abc123DEF45", title: "Fresh upload", published: "2026-12-29T10:00:00Z", summary: "" }];
  const listed = videosJsonLd(films).itemListElement as Node[];
  films.forEach((film, index) => {
    const [video] = graph(filmJsonLd(film, `/videos/${film.id}`));
    for (const key of ["name", "description", "thumbnailUrl", "uploadDate", "embedUrl"]) assert.ok(video[key], `${film.title} lacks ${key}`);
    assert.equal(listed[index].url, video.url);
  });
});
