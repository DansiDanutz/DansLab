import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import "./helpers/stub-css";
import ErrorPage from "../../src/app/error";
import GlobalError from "../../src/app/global-error";
import NotFound, { metadata as notFoundMetadata } from "../../src/app/not-found";

const FAILURE = Object.assign(new Error("secret database detail"), { digest: "4821077" });
const noop = () => undefined;

test("a page that crashes offers a retry and a way home, and leaks no error text", () => {
  for (const Page of [ErrorPage, GlobalError]) {
    const html = renderToStaticMarkup(createElement(Page, { error: FAILURE, reset: noop }));
    assert.match(html, /<button[^>]*>Try again<\/button>/);
    assert.match(html, /<a [^>]*href="\/"/);
    assert.match(html, /4821077/, "the reference helps find the failure in the logs");
    assert.doesNotMatch(html, /secret database detail/);
  }
});

test("the last-resort page brings its own document, because the layout has failed", () => {
  const html = renderToStaticMarkup(createElement(GlobalError, { error: FAILURE, reset: noop }));
  assert.match(html, /^<html lang="en">/);
  assert.match(html, /<title>/);
});

test("the 404 page has its own title instead of the homepage's", () => {
  assert.equal(notFoundMetadata.title, "Page not found");
  assert.match(renderToStaticMarkup(createElement(NotFound)), /href="\/"/);
});
