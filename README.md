# DansLab

[![CI](https://github.com/DansiDanutz/DansLab/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DansiDanutz/DansLab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **A human-led autonomous AI lab.** The public site lives at
> [danslab.vercel.app](https://danslab.vercel.app).

This repository is the DansLab website: a Next.js 15 app that shows the agent
fleet, the products it ships, the SemeClaw war room, the OpenPoker roadmap and
the OpenPlayers admin guide (in Romanian).

**The lab behind it:** [STORY.md](STORY.md) is the factual build log (the fleet,
the overnight runs, the method, with real log times). The literary telling lives
on the site at `/story`, and [`public/showcase.html`](public/showcase.html)
(served at `/showcase.html`) is the one-page static showcase.

Follow along on YouTube at [@DansLab-2026](https://www.youtube.com/@DansLab-2026)
and in the [AiForAll community](https://www.skool.com/aiforall-2183) on Skool.

---

## Pages

| Route | What it shows |
|---|---|
| `/` | Home: hero, fleet stats, agents and products |
| `/products` | Every product, grouped by what it is for |
| `/products/<id>` | One product: what it is, who it is for, how it works, screenshots, limits and links |
| `/ecosystem` | Interactive map of every agent, channel and service, with playable workflows |
| `/lab` | The lab |
| `/semeclaw` | SemeClaw, the open-source AI war room |
| `/OpenPoker-roadmap` | Daily OpenPoker delivery report, read live from `https://openplayers.live/roadmap.json` |
| `/GGPokerAdmin` | The complete OpenPlayers admin guide, in Romanian |
| `/story` | The story of the lab |
| `/videos` | Every YouTube episode, newest first, with Skool links |
| `/shipped` | Pull requests and releases of the last 7 days, read live from GitHub |
| `/status` | Live up/slow/down check of every product |
| `/tasks` | Private task newsroom (sign-in required, not indexed) |
| `/history` | Trading tips history, read live from the `data/trading-tips` branch |
| `/contact` | Structured contact by email or WhatsApp; nothing is stored on the site |

Menu order comes from `src/lib/site-nav.ts`; agents, products and stats come from
`src/lib/danslab-data.ts`; the product pages come from `src/lib/product-pages.ts`.

---

## Layout

```
src/
├── app/                  Routes (see the table above), metadata, sitemap, robots, OG image
│   └── api/trading-tips/ GET: trading tips history JSON for /history
├── components/           danslab/ (site sections), ggpoker-guide/, tasks/, history/, ui/
└── lib/                  Site data, nav, guide content, live-data fetchers
tests/site/               node:test suites for pages, metadata, links and data
tests/e2e/                Playwright checks in a real browser
packages/
└── openclaw-logger/      Optional fleet logger (TypeScript)
```

---

## Development

Requires Node 22 to 26. CI and production run 26 (`.nvmrc`).

```bash
npm install
cp .env.example .env   # optional settings, see the file
npm run dev            # http://localhost:3000
npm run lint
npm run build          # production build, includes the type check
npm test               # node:test suites in tests/site
npm run test:e2e       # every page and the main flows in Chrome (build first)
```

CI runs lint, build and tests on every push and pull request, plus a production
dependency audit (`npm audit --omit=dev --audit-level=high`). The site deploys
on Vercel.

See [CHANGELOG.md](CHANGELOG.md) for shipped work and [docs/archive](docs/archive) for older
notes, including the [May 2026 security audit](docs/archive/AUDIT_REPORT_2026-05-16.md).

---

## License

MIT, see [LICENSE](LICENSE).
