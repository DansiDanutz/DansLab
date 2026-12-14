# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed
- `src/_deprecated/` (old pipeline dashboard, studio and unauthed API routes;
  already excluded from the build and type check)
- `packages/video-pipeline/` (Python video pipeline). It is no longer used by
  the site; the code stays recoverable from git history (last present at
  `6db35a7`) and can be split into its own repo if it is ever revived
- `docker-compose.yml` (Redis for the commented-out pipeline worker only)
- Broken `npm run seed` script (pointed at a `lib/seed.ts` that no longer exists)

### Changed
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
