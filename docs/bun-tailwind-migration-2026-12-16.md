# Bun and Tailwind migration — 16 December 2026

**Production follow-up:** deployed and verified on 16 December 2026; see [production verification](bun-tailwind-production-2026-12-16.md). The notes below record the initial local migration.

Implemented locally in the existing Express/EJS application. The current visual identity is preserved; no Swiss redesign is required. No production deployment, existing database migration, catalogue publication or external email was performed.

## Changes

- Bun 1.4.5 is the application runtime and package manager. `packageManager` and the Bun engine requirement are recorded in `package.json`; `bun.lock` replaces the migrated npm lockfile. The previous Node engine requirement is removed.
- Application, CLI, browser and test scripts run with Bun. Existing `node:sqlite` and `node:test` APIs are retained through Bun compatibility, without changing storage schemas or weakening tests.
- Tailwind CSS and its CLI are pinned to 4.3.5. Both public/admin styles compile through source files in `assets/styles/`. The generated public files are retained for static previews. Preflight is omitted and utilities use `tw:` to preserve existing base rules and class names.
- The public `.actions` and `.featured-grid` rules use equivalent Tailwind `@apply` declarations. Other component rules, tokens, fonts, imagery, content and responsive breakpoints remain the existing ones. Storybook includes a working prefixed utility layout example.
- `bun run dev` builds CSS and starts two Tailwind watchers plus the Bun server watcher. CSS watchers use `--watch=always` so closed stdin does not stop the development process. Shutdown stops the child processes.
- `run.cmd` and its dependency/version checks use Bun and `bun.lock`. Its existing local backup/migration behaviour is retained, with a CSS build before normal startup.
- The Vercel configuration is prepared for Bun 1.4.x, frozen installation and a CSS build. `.vercelignore` now includes styling sources while continuing to exclude icon source assets and local/test data. Hosted deployment remains unverified.
- Playwright and Context7 MCP registrations use `bunx --bun`; restart Codex to load these saved changes.
- Storybook runs and builds through Bun. Disabling Vite's automatic public-directory copying prevents duplicate font copies and avoids including the large PDF collection in workshop output.

## Verification

| Check | Result |
| --- | --- |
| Fresh `bun install --frozen-lockfile` in a separate directory | Passed; Sharp native image generation and Tailwind native CLI also passed |
| `bun run check` | 53 JavaScript files parsed successfully |
| `bun run test` | 182 passed, 0 failed, across 36 files |
| `bun run test:a11y` | 50 responsive checks, 20 axe scans, buyer journeys and 40 internal links passed; no console errors |
| `bun run check:production` | Production-mode local startup, 54 EJS templates, 18 page checks and synthetic CSV/XLSX workflows passed |
| `bun scripts/run-local.js --check` | Passed without starting the app or migrating the local database |
| Storybook build and dev server under Bun | Passed |
| Storybook browser checks | 12 story/viewport axe and overflow checks passed; focus and computed brand colour verified |
| Bun development orchestration | Server, both CSS watchers, compiled CSS delivery and shutdown passed with an isolated temporary database |
| Lighthouse runner under Bun | HTML and JSON reports generated without a Lighthouse runtime error |
| `bun audit --prod` | No vulnerabilities found across 172 production packages |

## Visual comparison

Compared full-page screenshots before and after at 375px and 1440px for the home page, product listing, product detail, about, contact, quotation form and admin login. All 14 comparisons passed a 0.01% rendering tolerance. Thirteen were pixel-identical. The remaining desktop product listing differed by 295 pixels out of 4,785,120 (about 0.0062%), confined to the native select's “All types” text. Its complete computed style comparison showed no changed properties, and page dimensions were identical. This is not a layout or branding change.

Screenshots and machine-readable reports are in ignored `test-results/bun-tailwind/`. The reference screenshots were captured before the CSS migration; the original stylesheet/package snapshots are retained there for review.

## Limits

The local Lighthouse home-page run scored 99 performance and 100 accessibility, best practices and SEO. This is a single local lab run against synthetic local data, not a production benchmark, field Core Web Vitals result or accessibility certification. Edge emitted its temporary-profile cleanup warning after successful report generation.

The existing Lighthouse development dependency advisories were not addressed by unrelated upgrades. Storybook retains its large development tooling chunk warnings. Bun's optional Parcel watcher install script remained blocked by its default lifecycle policy; the installed platform binary worked in the verified watcher flow. No broader script trust was added.

The Vercel Bun runtime settings are prepared for the next reviewed release, using the [documented runtime configuration](https://vercel.com/docs/functions/runtimes/bun). Hosted execution, real PostgreSQL traffic and external SMTP delivery were not exercised by these local tests.

See [frontend tooling](frontend-tooling.md) for current installation and development commands.
