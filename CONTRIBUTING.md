# Contributing

How to change the DansLab website. `CLAUDE.md` has the map of the code and the rules the tests
enforce.

## Branching

- Work on a feature branch, not `main`. Branch names: `feat/...`, `fix/...`, `chore/...`,
  `docs/...`, `security/...`.
- Open a PR against `main`. CI runs lint, build, tests and a dependency audit on every PR.
- Merging to `main` deploys the site.

## Commits

Conventional commit format:

```
<type>: <short summary>

<optional body explaining why, not what>
```

Types in use: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`, `security`.

## Code style

- TypeScript strict mode is on. No `any` without justification.
- App Router only. Client components opt in with `"use client"`.
- Immutable patterns. Avoid in-place mutation of arrays and objects you didn't create.

## Tests

- New behavior gets new tests in `tests/site/` (`node:test`).
- Run locally before pushing (Node 22 or newer):

```bash
npm ci
npm run lint
npm run build
npm test
```

## Security

Found a vulnerability? **Do not open a public issue.** Reach Dan through
https://danslab.vercel.app/contact instead.

## Adding a new env var

1. Read it in code with `process.env.X`.
2. Add it to `.env.example` with a comment on what it is for and a safe placeholder. A test fails
   when that file and the code disagree.
3. Never commit a real value. GitHub blocks pushes that contain known kinds of secrets, but it does
   not recognise all of them.

## Pull request checklist

- [ ] CI is green
- [ ] New behavior has tests
- [ ] `CHANGELOG.md` mentions what visitors or contributors will notice
- [ ] `.env.example` updated if an env var was added
- [ ] No debug output and no secrets in code, logs or commit messages
