# CLAUDE.md

Guidance for Claude (and any other coding agent) working in this repository.

## What this is

The public website for Dan's Lab, deployed on Vercel at https://danslab.vercel.app.
Next.js 15 App Router, React 18, TypeScript (strict), Tailwind CSS 4, ESLint 10, Node 26.

It is a mostly static showcase site: the agent fleet, products, YouTube episodes,
the lab story, a live ship log and a product status board. A few pages read live
data at request time (GitHub, YouTube RSS, the trading-tips feed, Supabase).

## Commands

```bash
npm ci            # install (engine-strict: Node 22 to 26; CI and production run 26, see .nvmrc)
npm run dev       # local dev server
npm run lint      # eslint . (flat config in eslint.config.mjs)
npm run build     # production build (what Vercel runs)
npm test          # node:test suite in tests/site, run through tsx
npm run test:e2e  # Playwright in the installed Chrome; run `npm run build` first
npx tsc --noEmit -p .   # type check
npm run freshness # live check of danslab.vercel.app (network; exits 1 if anything is stale)
npm run live-check # is the live site, a feed or a product down? (network; the hourly workflow runs it)
```

CI (`.github/workflows/ci.yml`) runs three required checks on every PR to `main`:
**"Lint, build, test"** (`npm ci`, lint, build, test), **"Production dependency audit"**
(`npm audit --omit=dev --audit-level=high`) and **"Browser checks"** (the Playwright suite).
Run lint, build and test before pushing.

## Where things live

| Path | What |
|------|------|
| `src/app/` | One folder per route (`page.tsx`), plus `layout.tsx`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `api/trading-tips/route.ts` |
| `src/lib/danslab-data.ts` | Agents, products, stats: most of the homepage content |
| `src/lib/night-shift.ts` | Places the ship log's merges on Cluj time for the homepage chart |
| `src/lib/home-products.ts` | Which products the homepage features; the rest are listed in the groups of `/products` |
| `src/lib/contact.ts` | Dan's contact details, the `/contact` topics and the email, Gmail and WhatsApp links |
| `src/lib/hero-feed.ts` | Turns the GitHub ship log into the build log rows on `/lab` |
| `src/lib/product-pages.ts` | Content of `/products` and `/products/<id>`, keyed by product id; screenshots are in `public/products/` |
| `src/lib/lab-data.ts` | Benches, board, recipe and facts shown on `/lab` |
| `src/lib/site.ts`, `page-metadata.ts` | Site URL and name; `pageMetadata()` builds each page's title, canonical URL and link preview |
| `src/lib/share-cards.ts`, `share-art.ts`, `share-image.tsx` | The link preview image of every page and product, served from `/og/<name>.png` |
| `src/lib/films.ts`, `public-paths.ts` | The film pages at `/videos/<YouTube id>`, and every address the sitemap lists |
| `src/lib/structured-data.ts`, `llms-text.ts`, `ship-feed.ts` | schema.org data, the `/llms.txt` summary and the RSS feed at `/feed.xml` |
| `src/lib/site-nav.ts` | `SITE_PAGES`, the page list in menu order; header and footer both read it. `menu: "main"` puts a page in the header itself, the rest open under More |
| `src/lib/cost-audit.ts` | Figures of the article at `/ai-agent-costs`, as stated in the film of 30 July 2026. They stay as they were that month |
| `src/lib/agents-kept.ts`, `articles.ts` | Facts of the article at `/ai-agents-worth-keeping`, dated July and October 2026; and which film links to which article |
| `src/lib/videos.ts` | Hand-written YouTube episode list (newest first) and Skool links |
| `src/lib/shiplog.ts`, `status.ts`, `spotlight.ts`, `youtube-*.ts` | Live data for `/shipped`, `/status` and the episode spotlight |
| `src/lib/roadmap.ts` | Checks and reads the OpenPoker roadmap feed for `/OpenPoker-roadmap` |
| `src/lib/feed-timeout.ts` | `feedTimeout()`: pass it as `signal` to every fetch of another server |
| `src/lib/trading-tips-history.ts`, `trading-tips-guards.ts` | Reader for the trading-tips feed used by `/history`; the guards skip malformed entries |
| `src/lib/tasks/` | Model and Supabase store for the private `/tasks` page |
| `src/lib/ggpoker-guide/` | JSON content for `/GGPokerAdmin` (Romanian) |
| `src/components/danslab/` | Site components; `src/components/{lab,history,tasks,ggpoker-guide}/` belong to those pages |
| `tests/site/` | Unit and integration tests (`*.test.ts`, `node:test` + `node:assert/strict`) |
| `tests/e2e/` | Browser tests (`*.spec.ts`, Playwright): every page in `SITE_PAGES` loads without console errors, fits the screen and passes axe, plus the main flows. `outage.spec.ts` runs against a second server that can reach no feed |
| `scripts/site-freshness.ts` | The weekly freshness check behind `npm run freshness` |
| `scripts/live-check/` | The hourly outage check (`.github/workflows/live-check.yml`). It keeps one public issue, so its texts never quote a server's answer |
| `scripts/task.mjs` | CLI that writes to `/tasks`; runs on Dan's Mac with the Supabase CLI sign-in |
| `supabase/tasks/` | Schema and row-level-security policies for `/tasks` |
| `packages/openclaw-logger/` | Separate fleet logger package, kept on purpose; not part of the site build |

Imports use the `@/` alias for `src/`.

## Rules that the tests enforce

- **Adding or removing a page:** add/remove its entry in `SITE_PAGES` in `src/lib/site-nav.ts`.
  `tests/site/site-pages.test.ts` fails if any `src/app/**/page.tsx` route is missing from that
  list, or the list has a page that does not exist. Labels must be unique.
- **Products:** every product card needs cover art (`ProductArt`/`ProductCovers`), HTTPS or
  same-site links, no placeholders, no duplicates, and flagship products keep their canonical URLs.
- **Product pages:** every product except the two YouTube channels has an entry in `PRODUCT_PAGES`
  and a place in `PRODUCT_GROUPS`. Facts come from the product's own site or public repository; update
  `FACTS_CHECKED_ON` when you check them again. No win rates, user counts or testimonials.
- **Page metadata:** export `metadata = pageMetadata({ path, title, description })`. Leave the site
  name out of the title, because the layout appends it. Titles stay within 60 characters with the
  site name, descriptions within 160. The sitemap follows `SITE_PAGES`,
  `PRODUCT_PAGES` and `VIDEOS` by itself; another kind of page made from data is added in `public-paths.ts`.
- **Link previews:** `pageMetadata()` picks the image by path. A new page needs an entry in
  `PAGE_CARDS`, a new product a drawing in `PRODUCT_ART`. Structured data, `/llms.txt` and the feed
  only repeat what public pages show: no ratings, prices, server names or private pages.
- **Security policy:** the Content-Security-Policy lives in `next.config.mjs`. A new external image,
  video, API or embed must be added there or the browser blocks it.
- **Accessibility:** text greys in `globals.css` keep at least 4.5:1 contrast, paragraphs
  are never below 12px (only labels in capitals may be), and pages never
  render their own `<main>` (the layout does; `global-error.tsx` is a separate document).
- **Videos:** the list in `videos.ts` stays newest first with unique ids; the test pins the
  expected count, so update it when you add an episode.
- **No real IP addresses** in any tracked text file, docs and SQL included (`no-real-ips.test.ts`).
  The repository is public, so keep server logins and network names out of it too.
- **`/tasks`** stays `noindex`, uses only the public Supabase anon key, and the list of
  accounts allowed to read it never goes in this public repo.

When you change behaviour, add or update a test in `tests/site/`. `tests/tsconfig.json` compiles
JSX, so tests can render components with `react-dom/server` instead of reading source text.
A test that imports a component with a CSS import starts with `import "./helpers/stub-css"`.

## Data branch: keep it off `main`

`data/trading-tips` is a live data branch. A machine in the lab publishes
`trading-tips-history.json` there on a schedule, and `/history` reads it at runtime through the
GitHub API (raw.githubusercontent.com as fallback). **Never merge it into `main`, never base work
on it, and never commit that JSON to `main`.**

## Environment

The site builds and the tests pass with no environment variables. At runtime it optionally uses:

- `GITHUB_TOKEN` to raise the GitHub rate limit for the ship log
- `VERCEL_GIT_COMMIT_SHA` (set by Vercel) for the commit shown in the footer

`/tasks` needs no env vars: its Supabase URL and public anon key are in `src/lib/tasks/config.ts`.
`.env.example` lists only keys the code reads; `tests/site/env-example.test.ts` enforces that.

Production env vars are set by Dan in the Vercel dashboard. Do not add, change or print secrets,
and never commit `.env*` files.

## Conventions

- Branch from `main` (`feat/`, `fix/`, `chore/`, `docs/`), open a PR, let CI go green.
  Conventional commit messages (`feat:`, `fix:`, `chore:`, `docs:`, `test:` …).
- App Router only; client components opt in with `"use client"`.
- Prefer immutable data (`readonly`, `as const`, `Readonly<…>`), as the existing `src/lib` modules do.
- Content facts on the site (versions, stats, activity, episodes) should be verified, not guessed.
  The weekly refresh PRs run `npm run freshness` first and only change facts that drifted.
- Tailwind 4 is configured CSS-first: the theme lives in `@theme` blocks at the top of
  `src/app/globals.css` and there is no `tailwind.config.*`. PostCSS uses `@tailwindcss/postcss`.
  `fonts.css` owns `--font-sans/serif/mono`, so don't redefine those in `@theme` without checking
  the site's `--sans/--serif/--mono` stacks.
- ESLint 10 uses the flat config in `eslint.config.mjs` (from `eslint-config-next` 16); `.eslintrc*`
  files are not read any more. `tests/site/tooling.test.ts` guards both setups.

## Docs in this repo

`README.md`, this file and `CHANGELOG.md` describe the current site. `STORY.md` is narrative
source material for the YouTube channel. `docs/archive/` and `business-mapper/` hold older
fleet-wide notes. Treat them as background, not as a description of this codebase.
