# Brand-neutrality production release — 16 December 2026

Live at https://surgicalessence.com. Production deployment `dpl_BALVUQFKaNBRZWhxh76adGqzCGTS` is READY and the custom domain resolves to it. Vercel hosted build succeeded in 28 seconds.

## Source and scope

Deployed commit `e6aae8811930a6e8bf72a2163ee6d64b492ce3c2`, branch `codex/brand-neutrality-20261216`, repository `maafkarbai/SurgicalEssenceFrontend`. The release checkout is `C:/Users/local user/.codex/worktrees/brand-neutrality/SE App`, attached to this chat. It starts from the exact previous live source `f64d9e1a6b4ccd802952645631be892ad7669e79`.

The release includes neutral homepage/About/Contact/quotation copy, shared header/footer and metadata updates, an accessible Contact Company Information accordion with matching PostalAddress microdata, preserved legal disclosures, and associated checks. Existing sourced registration and address facts remain truthful and accessible. No manufacturing, certification, origin or overseas-office claims were added.

Unrelated local XLSX verification changes were excluded. No local product data, media records, accounts or customer enquiries were uploaded. No database/provider settings, source PDFs, Google file permissions, routes, canonical URL generation or indexing rules were changed. The original implementation audit and inventory are in [the audit report](brand-neutrality-audit-2026-12-16.md).

The initial CLI file upload was stopped after making no deployment. Deployment then used the existing authenticated Vercel/GitHub connection with the exact tested commit. No deployment was duplicated.

## Verification of the exact release checkout

- 169 server tests passed; syntax checks passed.
- Production runtime check passed: 54 compiled EJS templates, 18 public/admin page checks and isolated CSV enquiry workflow.
- Local browser suite passed: 50 responsive checks, 20 standard accessibility scans plus expanded company-detail checks, existing quote/RFQ/no-JavaScript journeys and 40 internal links.
- This Express/EJS application has no separate application compilation step; the hosted Vercel build succeeded.

The earlier root workspace audit reports 182 tests because its existing local test suite includes additional work outside this production release. The 169 count above is the exact deployed application baseline plus the neutrality regression test.

## Live desktop and mobile verification

`tests/live-brand-neutrality.js` ran against the anonymous production custom domain, not a local server or preview.

- 50 successful page/layout checks: 10 pages at 320, 375, 768, 1024 and 1440 pixels. No horizontal overflow.
- 20 site-owned WCAG-tagged axe scans at 375 and 1440 pixels: no detected violations, including the expanded Company Information accordion. Automated scans are not a complete manual accessibility audit.
- Geography-free titles, descriptions and Open Graph title/descriptions; correct public canonicals; neutral shared utility/footer; discoverable Company Information links.
- Accordion opens by keyboard and displays the sourced address/registration; it also works with JavaScript disabled. Legal and privacy pages retain registered identity.
- Mobile menu opens/closes with Escape. Product selection reaches the browser-local quotation list. No live enquiry or message was submitted.
- All 25 sitemap URLs returned HTTP 200. Public marketing HTML has no targeted geographical names; intended company/legal/regulatory disclosures remain.
- Exact sitemap and robots bodies match the pre-release baseline.
- Direct searchable catalogue PDF returns HTTP 206 with the unchanged expected total length of 20,986,271 bytes. Google Drive iframe URL and CSP remain intact.
- No page JavaScript errors recorded. Deployment-scoped Vercel error/fatal runtime log query returned zero records during verification.
- Desktop About and mobile homepage/expanded Contact screenshots were visually reviewed.

### Existing third-party accessibility finding

The full catalogue-page scan detects `aria-prohibited-attr` inside Google's separately controlled PDF viewer at both 375 and 1440 pixels: a Google `div` has an `aria-label` without an appropriate role. The catalogue template/viewer was unchanged by this release. Full-scan findings are retained in `report.json` under `thirdPartyAccessibility`. The subsequent site-owned catalogue scan excludes only the Google Drive iframe; no site element or rule was broadly disabled. The direct PDF alternative remains available. This release does not claim that Google's embedded viewer passes accessibility checks.

## Evidence and recovery

Live results and screenshots are under `test-results/brand-neutrality-live/` in both the root workspace and release checkout: `report.json`, `http-report.json`, `runtime-errors.jsonl`, and desktop/mobile PNGs. The release checkout also has `release-tests.log`, `release-check.log`, `release-production.log`, `release-local-browser.log` and `test-results/brand-neutrality-live-run.log`.

Recovery point: prior production deployment `dpl_7hreAv5hARYApowrYR1JvrG8i8Ue`, source `f64d9e1a6b4ccd802952645631be892ad7669e79`. No rollback was needed or performed.
