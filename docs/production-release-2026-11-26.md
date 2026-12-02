# Production release — 26 November 2026

The requested custom icons and light-only theme are live at **https://surgicalessence.com**. The user explicitly authorized production deployment in this chat.

## Released

- Project: `surgicalessencefrontend`, team `abdullafarooqs-projects`.
- Production deployment: `dpl_3CmhVcT8oRFnPxNDuCN5MBhyzn3z`, READY, production aliases assigned without errors.
- Git commit: `034f3b120e1d2d1d5ff8b227879a8c53b87c4a6c`, fast-forwarded to the existing `master` production branch.
- The 24-symbol SVG sprite, icon-enhanced existing public pages, quote-list icon state, light browser controls, light footer/quality/quotation sections and colour footer logo were released.
- This is a visual release on the existing production backend. It introduces no database schema changes, backend dependencies or unavailable navigation destinations. Existing routes and catalogue data are retained.
- Private local data, credentials, recovery archives, test output and working copies were excluded from the deployment.

## Validation

The exact visual release passed 12 existing server tests, 45 responsive browser checks at five widths, 18 WCAG axe checks, four buyer journeys and 29 internal-link checks locally. It was independently reviewed. The broader local consolidated application previously passed its separate 129-test suite; these are different source versions and the counts must not be confused.

Preview deployment `dpl_97Aqo3ZrExfVQ9h781di3eDp9xZe` passed hosted checks before production deployment. The production deployment was rebuilt with production settings, reached READY and assigned `surgicalessence.com` plus the existing Vercel production aliases.

Read-only verification against the live custom domain confirmed:

- Home, catalogue, instrument detail, quality, OEM, quote list, quotation form and privacy pages all returned 200 with the expected page identity, custom icon sprite URL and light-theme metadata.
- All 24 SVG symbols and the sitemap were available.
- Icons visibly rendered at 375px and 1440px. A dark device preference still produced light page, footer, quality and CTA surfaces.
- No horizontal overflow, page errors or axe violations were found in the hosted homepage checks. Mobile menu interaction worked.

Live enquiry submission was not exercised because it creates real business records and may trigger notifications. Existing enquiry/backend behavior was retained; its database dependency is not claimed healthy by these read-only visual checks.

Machine-readable reports: `tmp/preview-verification.json`, `tmp/production-verification.json`. Hosted screenshots are under `C:\Users\local user\Documents\Codex Previews\production-icons-{375,1440}.png` and `production-footer-{375,1440}.png`.

## Consolidated backend release remains pending

The full local CMS, accounts, sales pipeline, editorial and sitemap upgrade was first deployed to previews from `codex/production-sync-20261126`. Its build succeeds, but database-backed requests return HTTP 503. Sanitized runtime logs identify PostgreSQL error `XX000`. It was not promoted, because doing so would make the existing working public site unavailable.

The complete implementation is preserved on the remote consolidation branch and in the main SE App workspace. The production-safe visual branch is `codex/production-visual-20261126`. The full feature upgrade needs its cloud database connection diagnosed/repaired and then repeat hosted checks before release. No credentials were retrieved or modified, no real customer records were changed, and no email worker or scheduler was activated during this release.

## Recovery

Previous production deployment: `dpl_8RkwERWFWCotJhKVcZxXFkGGJyVs`; previous production commit: `5792bb9e26404d8a6f69eb10f8154153d9dcd28e`. These are recorded for an explicitly requested rollback if a later issue requires one.
