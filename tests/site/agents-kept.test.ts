import "./helpers/stub-css";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import AgentsWorthKeepingPage from "../../src/app/ai-agents-worth-keeping/page";
import { AGENTS_KEPT_FILM_ID, JULY_COUNT, RUNNING_AGENTS } from "../../src/lib/agents-kept";
import { FILM_ARTICLES } from "../../src/lib/articles";
import { SEATS } from "../../src/lib/cost-audit";
import { SITE_PAGES } from "../../src/lib/site-nav";
import { VIDEOS } from "../../src/lib/videos";

const html = renderToStaticMarkup(createElement(AgentsWorthKeepingPage));

test("the July counts add up, and the eight are the ones in the cost audit", () => {
  assert.equal(JULY_COUNT.paused + JULY_COUNT.running, JULY_COUNT.setUp);
  assert.equal(RUNNING_AGENTS.length, JULY_COUNT.running);
  assert.deepEqual(RUNNING_AGENTS.map(({ name }) => name).sort(), SEATS.map(({ agent }) => agent).sort());
});

test("neither the article nor the film's summary claims a test of thirty agents", () => {
  assert.match(html, /shows no test of thirty agents/);
  const film = VIDEOS.find(({ id }) => id === AGENTS_KEPT_FILM_ID);
  assert.ok(film);
  assert.doesNotMatch(film.summary, /thirty|\b30\b|test/i);
});

test("every film the article links to is in the list", () => {
  const ids = [...html.matchAll(/href="\/videos\/([\w-]+)"/g)].map(([, id]) => id);
  assert.ok(ids.length >= 5);
  for (const id of ids) assert.ok(VIDEOS.some((video) => video.id === id), id);
});

test("every article linked from a film is a page of the site", () => {
  for (const [id, { path }] of Object.entries(FILM_ARTICLES)) {
    assert.ok(VIDEOS.some((video) => video.id === id), id);
    assert.ok(SITE_PAGES.some(({ href }) => href === path), path);
  }
});

test("the article names no provider, address or port", () => {
  assert.doesNotMatch(html, /droplet|frankfurt|digitalocean|\bport\b|backup|api key/i);
});
