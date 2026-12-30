// Loaded into the server before Next.js: every feed the site reads fails, as in a real outage.
import fs from "node:fs";

globalThis.fetch = async (input) => {
  throw new TypeError(`fetch failed (outage test): ${input instanceof Request ? input.url : input}`);
};

// Next.js would answer with a feed it saved on disk earlier, perhaps by the other test server.
const SAVED_FEEDS = /[\\/]cache[\\/]fetch-cache[\\/]/;
const { readFile } = fs.promises;
fs.promises.readFile = async (path, ...rest) => {
  if (SAVED_FEEDS.test(String(path))) throw Object.assign(new Error(`ENOENT: ${path}`), { code: "ENOENT" });
  return readFile(path, ...rest);
};
