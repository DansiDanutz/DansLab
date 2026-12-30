import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Supabase projects the browser talks to: the private /tasks page and public/viewer.html.
const TASKS_ORIGIN = "https://gvuuauzsucvhghmpdpxf.supabase.co";
const VIEWER_ORIGIN = "https://asjtxrmftmutcsnqgidy.supabase.co";

// Next inlines its bootstrap scripts and the pages are static, so there is no per-request
// nonce to use instead of 'unsafe-inline'. React needs eval only in development.
const SCRIPT_SOURCES = ["'self'", "'unsafe-inline'", ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : [])];

// The comment toolbar Vercel adds to preview deployments. Production never loads it.
// https://vercel.com/docs/vercel-toolbar/managing-toolbar
const TOOLBAR_SOURCES = process.env.VERCEL_ENV === "preview" ? {
  "script-src": ["https://vercel.live"],
  "style-src": ["https://vercel.live"],
  "img-src": ["https://vercel.live", "https://vercel.com", "blob:"],
  "font-src": ["https://vercel.live", "https://assets.vercel.com"],
  "connect-src": ["https://vercel.live", "wss://ws-us3.pusher.com"],
  "frame-src": ["https://vercel.live"],
} : {};

const CONTENT_SECURITY_POLICY = Object.entries({
  "default-src": ["'self'"],
  "script-src": SCRIPT_SOURCES,
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "https://i.ytimg.com", TASKS_ORIGIN],
  "font-src": ["'self'"],
  "media-src": ["'self'", TASKS_ORIGIN],
  "connect-src": ["'self'", TASKS_ORIGIN, VIEWER_ORIGIN],
  "frame-src": ["https://www.youtube-nocookie.com"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
}).map(([directive, sources]) => [directive, ...sources, ...(TOOLBAR_SOURCES[directive] ?? [])].join(" ")).join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// A changed font gets a new file name (see public/fonts/README.md), so browsers may keep the old
// one for good instead of asking again on every visit.
const FONT_HEADERS = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Written into the code at build time, for the "last deploy" line in the footer.
  env: { BUILD_DATE: new Date().toISOString().slice(0, 10) },
  // Keep titles and descriptions in <head> on dynamic pages, for every visitor. Next streams them
  // into <body> by default, where simple crawlers and link previews do not look.
  htmlLimitedBots: /.*/,
  // Pin the file-tracing root to this directory so Next.js does not infer
  // it from the parent monorepo's pnpm-lock.yaml. Without this, dev/build
  // emit a workspace-root warning on every run.
  outputFileTracingRoot: __dirname,
  async headers() {
    return [
      { source: "/(.*)", headers: SECURITY_HEADERS },
      { source: "/fonts/:file(.*\\.woff2)", headers: FONT_HEADERS },
      // Raw data, not a page to find in search. (/tasks and /audit say noindex themselves.)
      { source: "/api/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
