import assert from "node:assert/strict";
import { test } from "node:test";

import { PRODUCTS } from "../../src/lib/danslab-data";
import { hasProductArt, productArt } from "../../src/lib/share-art";
import { SHARE_CARDS, shareCardBySlug, shareCardFor, shareImage } from "../../src/lib/share-cards";
import { renderShareImage } from "../../src/lib/share-image";

test("every product has a preview image of its own, found by its page address", () => {
  const drawings = new Set<string>();
  for (const product of PRODUCTS) {
    const card = shareCardFor(`/products/${product.id}`);
    assert.equal(card.title, product.name);
    assert.equal(shareImage(`/products/${product.id}`).url, `/og/products-${product.id}.png`);
    assert.ok(hasProductArt(product.id), `${product.name} has no drawing in PRODUCT_ART`);
    drawings.add(productArt(product.id, "#ffffff"));
  }
  assert.equal(drawings.size, PRODUCTS.length, "two products share a drawing");
});

test("a product without a drawing gets a mark that is its own and never changes", () => {
  assert.equal(productArt("brand-new", "#ffffff"), productArt("brand-new", "#ffffff"));
  assert.notEqual(productArt("brand-new", "#ffffff"), productArt("another-one", "#ffffff"));
});

test("a page without a card falls back to the home image", () => {
  assert.equal(shareImage("/no-such-page").url, "/og/home.png");
});

test("card addresses are unique and lead back to their card", () => {
  assert.equal(new Set(SHARE_CARDS.map((card) => card.slug)).size, SHARE_CARDS.length);
  for (const card of SHARE_CARDS) assert.equal(shareCardBySlug(card.slug), card);
});

test("a card renders to a 1200 by 630 PNG", async () => {
  const response = await renderShareImage(shareCardFor("/GGPokerAdmin"));
  assert.equal(response.headers.get("content-type"), "image/png");
  const png = Buffer.from(await response.arrayBuffer());
  assert.equal(png.toString("latin1", 1, 4), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});
