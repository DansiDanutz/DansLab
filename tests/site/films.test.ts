import assert from "node:assert/strict";
import { test } from "node:test";

import { filmHead, findFilm, moreFilms, productsIn } from "../../src/lib/films";
import { shareImage } from "../../src/lib/share-cards";
import { VIDEOS, type Video } from "../../src/lib/videos";

const byId = (id: string) => VIDEOS.find((video) => video.id === id) as Video;
const FRESH: Video = { id: "newUpload01", title: "Fresh upload", published: "2027-01-01T00:00:00Z", summary: "" };

test("a film is found in the list without asking YouTube, and a newer one in the feed", async () => {
  const unread = async () => { throw new Error("the feed was read"); };
  assert.equal((await findFilm(VIDEOS[3].id, unread))?.title, VIDEOS[3].title);
  assert.equal((await findFilm(FRESH.id, async () => [FRESH]))?.title, "Fresh upload");
  assert.equal(await findFilm("notUploaded", async () => [FRESH]), undefined);
  assert.equal(await findFilm("nothing", unread), undefined, "not a YouTube id, so there is nothing to ask");
});

test("a film is not reported missing while YouTube's feed is down", async () => {
  await assert.rejects(findFilm(FRESH.id, async () => []), /unavailable/);
  assert.equal((await findFilm(VIDEOS[0].id, async () => []))?.id, VIDEOS[0].id);
});

test("every film's title and description fit in a search result", () => {
  const titles = new Set(VIDEOS.map((video) => filmHead(video).title));
  assert.equal(titles.size, VIDEOS.length, "two films share a title");
  for (const video of [...VIDEOS, FRESH]) {
    const { title, description } = filmHead(video);
    assert.ok(`${title} | DansLab`.length <= 60, title);
    assert.ok(description && description.length <= 160, description);
  }
});

test("a film links the products it names, and no lookalikes", () => {
  assert.deepEqual(productsIn(byId("x9gel9kZz14")).map(({ id }) => id), ["nervixpay", "fakereal"]);
  assert.deepEqual(productsIn(byId("P65UsRzyXTk")).map(({ id }) => id), ["nervix"]);
  assert.deepEqual(productsIn(byId("SXT8FiIgvgQ")), []);
});

test("every film leads to three others", () => {
  for (const video of [...VIDEOS, FRESH]) {
    const ids = new Set(moreFilms(video).map(({ id }) => id));
    assert.equal(ids.size, 3);
    assert.ok(!ids.has(video.id));
  }
});

test("each film has its own preview image; a newer upload borrows the one of the list", () => {
  assert.equal(new Set(VIDEOS.map(({ id }) => shareImage(`/videos/${id}`).url)).size, VIDEOS.length);
  assert.equal(shareImage(`/videos/${FRESH.id}`).url, "/og/videos.png");
});
