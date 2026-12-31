# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- A preview image for every page and product, drawn at build time and served from `/og/`. Before,
  every shared link showed the homepage's image
- A page for every film at `/videos/<id>`, with its player, summary and the products it names
- `/ai-agent-costs`: the July 2026 cost audit as an article, with the full bill, the eight salaries it is
  compared with and what the comparison leaves out
- `/ai-agents-worth-keeping`: which of the lab's 76 defined agents were running in July 2026, what became of
  them by October, and what is not known about the cuts
- Structured data for the lab, its founder, the site and every film
- `/llms.txt`, a plain-text summary for AI assistants, and `/feed.xml`, an RSS feed with one entry
  per day of merged pull requests and one per film. All of it is built from the same data as the pages
- Homepage chart of the week's merged pull requests on the clock in Cluj, with the night marked
- `/contact` topics can be linked (`/contact?topic=press`), and the message can be opened in Gmail or
  copied when no email app opens
- `/products` and a page for each product (`/products/<id>`): what it is, who it is for, how it
  works, screenshots, limits, links and the result of the last status check. The two YouTube
  channels have no page; their cards lead straight to the videos
- Content-Security-Policy on every response, and no more `X-Powered-By` header
- Error pages: a crashed page offers "Try again" and a way home instead of a blank screen, and
  the 404 page has its own title and heading
- Canonical URL and a correct link preview on every public page. Before, sharing any inner page
  showed the homepage's title, and two titles read "DansLab | DansLab"
- `favicon.ico`, Apple touch icon and web manifest (both URLs returned 404)
- "Skip to content" link for keyboard users
- Drawn product covers stop moving off screen and when the visitor asks for less motion
- Browser tests (`npm run test:e2e`, also in CI): every page loads without console errors, fits a
  phone and passes the axe accessibility checks, plus the main flows, among them the signed-in
  `/tasks` page against a stand-in for its database
- Browser tests for every link and file inside the site, the poker guide, the `/audit` login, the
  trading viewer, and a server that no feed answers. CI also checks the types of the tests
- An hourly check of the live pages, feeds, products and sign-ins. What stays down after three tries goes
  into one GitHub issue, which closes itself when everything answers again

### Removed
- The homepage terminal, stat boxes, agent filter and weekly bar chart, replaced by the chart above,
  a short proof strip and a crew section. The full ship log stays on `/shipped`
- The email and WhatsApp fields on `/contact`: the visitor's own app already sends the reply address
- The hand-written `ACTIVITY` list and `LIVE_MSGS` on the homepage (see Changed)
- The hand-written "online", "busy" and "thinking" states of the agents on the homepage and
  `/ecosystem`. Nothing measured them. An agent's drawer now says "main agent" or "support agent"
- `src/_deprecated/` (old pipeline dashboard, studio and unauthed API routes;
  already excluded from the build and type check)
- `packages/video-pipeline/` (Python video pipeline). It is no longer used by
  the site; the code stays recoverable from git history (last present at
  `6db35a7`) and can be split into its own repo if it is ever revived
- Seven files no page used (an old navbar, page wrapper, refresh button and UI kit) and the seven
  packages only they needed, among them framer-motion
- `docker-compose.yml` (Redis for the commented-out pipeline worker only)
- Broken `npm run seed` script (pointed at a `lib/seed.ts` that no longer exists)

### Changed
- Page titles and descriptions say what the page is about in words people search for, and fit in a
  search result. JSON under `/api/` is marked `noindex`
- The homepage opens with who Dan is, what the lab does and a way to get in touch. Six products have
  cover art with their live check, the other fourteen are a grouped list
- The menu shows five links, a More list and a "Talk to Dan" button, and collapses below 900px. It
  used to be 13 links in one row that needed 1360px
- `/contact` keeps a message the visitor wrote when they change the topic, and its links use the line
  breaks mail apps expect
- Muted greys are lighter and footer links taller, so every page passes the axe WCAG 2.2 AA checks
- No paragraph is smaller than 12px. The footer, the contact note and the poker guide went down to 9px
- Nothing is cut off on a 320px screen: `/lab` lost the edge of its agent cards there. The poker guide's
  skip link now opens below the header instead of behind it
- The sitemap is derived from `SITE_PAGES`, which adds the missing `/OpenPoker-roadmap`; the private
  `/tasks` page stays out
- `/audit` checks the login in the page itself as well as in the middleware, so a request that skips
  the middleware is still refused
- `/history` says its win rate and R totals are simulated, as the feed itself does; it used to call
  them realized. A malformed entry in that feed is skipped and logged instead of crashing the page
- Node is capped at 26, the version production already runs, and CI now tests that version. The open
  range let Vercel move the site to a new major by itself while CI tested Node 22
- The YouTube feed is retried once when YouTube answers 5xx
- `/lab`: the build log shows real merges and releases from GitHub. The benches and the board are
  labelled as examples, and trend lines drawn from invented numbers are gone
- Zmarty cover art no longer shows a win rate and a profit that nobody measured
- An agent's details on the homepage list who that agent really works with. Before, all 17 showed the
  same invented "last 30m" activity and two buttons that did nothing. The panel is now a real dialog:
  it has a name, keeps the keyboard focus inside and gives it back
- The comment toolbar works on Vercel previews; production still blocks it
- Every page downloads about 140 KB less: the background animation no longer loads a portrait. Phones
  also get a smaller poster for the newest episode
- Browsers keep the font files instead of asking for them again on every visit
- `/videos` shows a poster per episode and loads the YouTube player only when a visitor presses play
- `/history` opens with the newest 12 tips and a "Show more" button; printing still prints them all
- Titles and descriptions of dynamic pages are in `<head>` instead of being streamed into `<body>`
- `/history` filters are called "Wins" and "Losses", because they include expired trades
- Fixed the five components that set React state inside an effect (contact form, nav, GGPoker
  guide progress and active section, tasks list reset) and put `react-hooks/set-state-in-effect`
  back to an error
- Tailwind CSS 3 → 4: CSS-first config in `globals.css` (`@import "tailwindcss"` and `@theme`),
  `@tailwindcss/postcss` replaces the `tailwindcss` + `autoprefixer` PostCSS plugins,
  `tailwind.config.ts` and the unused `tailwindcss-animate` plugin removed. v3 preflight
  defaults (border colour, placeholder colour, button cursor, system mono for `font-mono`) are
  kept so pages render the same
- ESLint 8 → 10 with a flat `eslint.config.mjs` built on `eslint-config-next` 16;
  `npm run lint` now runs `eslint .` instead of the deprecated `next lint`
- Renamed the npm package `youtube-pipeline` → `danslab` and rewrote its description
- README and tsconfig no longer mention the removed folders
- `/history` says when its feed cannot be read, instead of showing an empty archive with zero tips,
  and says when two briefs in a row did not come
- `/tasks` and the trading viewer give up on a request that never answers and say so, instead of
  loading for ever

### Fixed
- `/products/nervixpay` no longer links to NervixPay's sample checkout or shows a picture of it. The sample
  displays a wallet address, and a visitor could have sent money there by mistake
- `/contact` keeps what a visitor types before the page has finished loading. It was replaced by the outline
- The summary of the film "I Tested 30 AI Agents" describes what the film shows: three servers, not a test of
  thirty agents
- The page of a newly uploaded film no longer turns into a 404 while YouTube's feed is down
- `/story` and `/lab` say that NervixPay takes USDC on Polygon, as its own site does. They still
  listed networks it does not offer now
- `/history` logged a React hydration error for every visitor outside UTC; times now say UTC
- `/OpenPoker-roadmap` failed to hydrate on about one in eight first loads after a server start; it
  is now rebuilt every five minutes instead of on each visit
- "Last deploy" in the footer is the date of the build. Pages that refresh themselves showed the day
  the server last started
- `/tasks` and the Romanian briefings on `/history` are marked as Romanian, so screen readers
  pronounce them right
- GrokBot is described by the work it does now, research for Fake / Real. Paper trading was retired
  in October
- A roadmap feed with an unexpected shape shows "not published yet" instead of failing the page and,
  because the page is rendered during the build, every deploy. Its links are used only when https
- Every live feed has an 8 second limit. A server that never answered kept `/history` waiting without end
- The dialog on `/semeclaw` is labelled as an example
- White text on the main buttons stays readable while the mouse is over them
- `/showcase.html` works with screen readers: page landmark, headings in order, a real roster table
  and a build log that the keyboard can scroll
- Voice control: episode posters and the `/ecosystem` map answer to the words shown on them
- Counters no longer start at 0 without JavaScript or with reduced motion
- Three ship log tests no longer fail on Node 22.18 (they passed on the newer 22.x that CI uses)
- `/history` says why a tip has no result: the price never reached the entry, or the stop came first. Both
  were labelled "NO CANDLES", as if the data were missing

## Site rebuild — 2026-05-21 to 2026-12-14

The repo went back to being the DansLab website. Highlights from `main`:

- **May**: Full redesign porting the DansLab design system into Next.js 15
  (`/`, `/ecosystem`, `/lab`, `/semeclaw`, `/story`, `/contact`), per-route
  metadata and OG image
- **July**: Site audit fixes, showcase page and build-log story, hero avatar
  star, live YouTube subscriber count, fail-closed release gate in CI
- **October**: Production dependency audit fixes
- **November**: Flagship projects, product cover art, ecosystem redesign, mobile
  nav fixes, JEV intelligence viewer, DanGG admin guide (`/GGPokerAdmin`),
  OpenPoker roadmap, `/tasks` newsroom, trading tips history (`/history`, read
  from the `data/trading-tips` branch)
- **December**: `/videos`, live site data and weekly site refreshes

## [2.0.0-pipeline] — 2026-05-16 (retired)

The short-lived "YouTube Pipeline" product. Everything below was later
superseded by the site rebuild above, and the pipeline code itself is removed
in [Unreleased].

#### Documentation
- Rewrote README for YouTube Pipeline product focus
- Added LICENSE (MIT), CHANGELOG, CONTRIBUTING
- Aligned `packages/video-pipeline/pyproject.toml` version with `package.json`

#### CI / Ops
- Added `.github/workflows/ci.yml` (Node 20, lint + build + test, advisory audit)
- Added `.github/dependabot.yml` (weekly npm, monthly GitHub Actions, grouped minor/patch)
- Bumped `actions/checkout@v4 → v6`, `actions/setup-node@v4 → v6`
- Bumped npm minor/patch group: `@supabase/supabase-js`, `framer-motion`,
  `lucide-react`, `@types/node`, `autoprefixer`, `tsx`

#### Security
- **API auth**: bearer-token middleware on `/api/pipeline/:path*`,
  constant-time compare, fail-closed if `PIPELINE_API_TOKEN` is unset
- **Rate limiting**: 60 req/min per (token, IP) composite key with
  `X-RateLimit-*` headers and `Retry-After` on 429
- **Next.js 15.1.6 → 15.5.18**: closes 8 HIGH CVEs (DoS, SSRF,
  middleware bypass, content disposition, image optimization, etc.)
- **Redis lockdown**: `127.0.0.1`-only port bind, `--requirepass` required,
  `--protected-mode yes`, healthcheck uses authenticated ping
- **Hardcoded credential removal**: stripped Supabase project URL fallback
  from `packages/openclaw-logger/scripts/deploy-all.sh`; script now
  fails-closed without `OPENCLAW_SUPABASE_URL` and validates URL shape
- **Dead surface removal**: moved 5 unauthed Supabase-backed API routes
  (`metrics`, `projects` + `[id]`, `team` + `[id]`, `revenue`, `connections`)
  out of the live build into `src/_deprecated/api/`
- **CVE batch**: `npm audit fix` closed `brace-expansion`, `flatted`,
  `picomatch`; total vulns 13 → 2 (remaining 2 are postcss-via-Next.js
  transitives, blocked by an absurd Next.js → 9.x downgrade)

#### Tests
- Added `tests/api/auth-middleware.test.ts` (10 cases — fail-closed,
  missing/malformed/wrong/empty bearer, valid pass-through, lowercase
  scheme, JSON shape)
- Added `tests/api/rate-limit-middleware.test.ts` (6 cases — under cap,
  over cap, 429 headers, per-IP isolation, 401s don't burn budget,
  pass-through headers)
- Added `tests/lib/rate-limit.test.ts` (6 cases — under limit, at limit,
  key independence, remaining countdown, reset window, time-based expiry)
- Added `npm test` script using built-in `node:test` runner (zero new deps)

#### Product
- Renamed package `danslab → youtube-pipeline` (v2.0.0)
- Stripped homepage + navbar to Dashboard + Studio only
- Moved non-pipeline pages and components to `src/_deprecated/`
- Removed 642 lines of orphan dead code (home/, lab/ components)

---

## [2.0.0] — 2026-05-16 (pre-changelog)

Initial unified product. Pipeline + web app merged into one monorepo.
History prior to the changelog format is recoverable via `git log`.
