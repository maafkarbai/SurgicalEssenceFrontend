# Frontend tooling

The project uses **Bun 1.4.5**, **Tailwind CSS 4.3.5**, Express/EJS and browser JavaScript. Preserve the current appearance; there is no Swiss design requirement. Start with `AGENTS.md` and `DESIGN.md`.

## Install, build and run

```powershell
bun install --frozen-lockfile
bun run build
bun run start
```

Copy `.env.example` to `.env` only for a new local environment. Bun loads local environment files automatically. `bun.lock` is authoritative; the npm lockfile was migrated. Existing SQLite files and the PostgreSQL adapter retain the same schema and interfaces.

`bun run dev` builds CSS, watches both CSS entry points, and starts the application with Bun's source watcher. Stop it with Ctrl+C. `run.cmd` uses Bun, retains the existing local backup/migration flow, and compiles CSS before startup. `bun scripts/run-local.js --check` checks prerequisites and port availability without starting the server or migrating data.

## Tailwind without a redesign

`assets/styles/public.css` and `assets/styles/admin.css` compile to `public/styles.css` and `public/admin.css`. The original public/admin rules live in `site.css` and `admin-legacy.css`; edit these source files rather than generated outputs. `public/tokens.css` retains shared values and loads before public CSS.

Preflight is omitted, utilities use the `tw:` prefix, and explicit sources cover `views`, public JavaScript and stories. Existing `.actions` and `.featured-grid` rules use `@apply` with equivalent values. New markup can use `tw:flex tw:items-center tw:gap-3`. Keep complete class names in source rather than constructing names from fragments. Existing unlayered component CSS keeps its cascade precedence.

```powershell
bun run build:css
```

Generated CSS is retained for static previews. Vercel's local configuration installs from `bun.lock`, compiles CSS and selects `bunVersion: "1.4.x"`. Styling sources are included in deployment input. The release is now live; see [production verification](bun-tailwind-production-2026-12-16.md).

References: [Tailwind CLI](https://tailwindcss.com/docs/installation/tailwind-cli), [omitting Preflight](https://tailwindcss.com/docs/preflight), [Bun compatibility](https://bun.sh/docs/runtime/nodejs-compat), [Vercel Bun](https://vercel.com/docs/functions/runtimes/bun).

## Component workshop

```powershell
bun run storybook
bun run build:storybook
```

Storybook runs at `http://127.0.0.1:6006`, uses compiled public CSS and real fonts/icons, and includes buttons, typography and a Tailwind layout example. It does not execute EJS or start the backend. Its axe-core panel supplements real route testing. Vite's `publicDir` is disabled to avoid duplicate asset copies and copying production PDFs.

Storybook 10.6.10, Vite 6.4.6 and Lighthouse 12.6.1 retain their existing versions. Package CLIs use `bunx --bun`.

## Checks

```powershell
bun run check
bun run test
bun run test:a11y
bun run check:production
bun audit --prod
```

`check` uses Bun's transpiler to parse application, browser and tooling JavaScript without executing it. `test` runs the existing tests under Bun, retaining compatible `node:test` imports. `bunfig.toml` restricts discovery to `tests`.

The browser suite uses installed Edge by default and an isolated temporary SQLite database. It checks five responsive widths, mobile/desktop axe scans, buyer journeys and internal links. Set `BROWSER_CHANNEL` for another installed supported browser. Reports are in ignored `test-results/`. Automated checks do not establish complete accessibility compliance.

## Lighthouse

With the local application running:

```powershell
bun run audit:lighthouse http://127.0.0.1:3000/
```

The runner selects installed Edge on Windows unless `CHROME_PATH` specifies another Chromium executable. HTML and JSON reports overwrite the latest results in `test-results/lighthouse/`. Lab scores are not production field performance.

The previous setup audit identified development-only advisories in Lighthouse's dependency tree. These remain a separate maintenance item; a production audit does not cover all development dependencies.

## Codex tools

```powershell
codex mcp add playwright -- bunx --bun @playwright/mcp@latest
codex mcp add context7 -- bunx --bun @upstash/context7-mcp
```

Restart Codex to load the updated global registrations. Playwright's version command and Context7's help command were verified through Bun. Figma tools and the frontend-design skill were already available.

See [migration verification](bun-tailwind-migration-2026-12-16.md) for evidence and limitations. This tooling change does not publish catalogue records, send external email or deploy the site.
