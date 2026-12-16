# Bun/Tailwind production release — 16 December 2026

Live at [surgicalessence.com](https://surgicalessence.com). Vercel deployment `dpl_HJ1ZTsQZa4DeWJDogTruYontVxNY` is READY and PROMOTED. The custom-domain alias explicitly points to this deployment. The hosted API function reports runtime `bun1.4.x`.

## Source and scope

Deployed commit `b8420d36413b934f5ce0e1192a792cb10f9a626e`, branch `codex/bun-tailwind-live-20261216`, repository `maafkarbai/SurgicalEssenceFrontend`. Release checkout: `C:/Users/local user/.codex/worktrees/bun-tailwind/SE App`, attached to this chat.

The release starts from the exact previous live footer-profile source, `db7588f147deeb1f6e14e0deac52f5d4f699368f`. It adds Bun installation/runtime/scripts, a frozen `bun.lock`, Tailwind CSS 4.3.5 compilation for the existing public/admin styles, and frontend development tools. Tailwind has no Preflight reset and uses prefixed utilities. Extracted tokens retain their original values. There is no Swiss redesign requirement.

Original CSS values were compared to the prior live source before release. Backend application code, catalogue PDFs, product data, images, phone/profile destinations, legal/company details, metadata and indexing rules were preserved. No database migrations, live enquiry submissions or external emails were performed. Unrelated local XLSX verification changes were excluded from the release.

## Hosted deployment adjustments

- The first CLI source upload was stopped after it stalled; deployment inventory confirmed that it had created no deployment. The release then used the existing authenticated Vercel/GitHub connection.
- The first Git preview exposed Vercel's default `dist` output assumption after adding a build command. Setting `outputDirectory` to the existing `public` directory fixed the build. The live domain stayed on the previous release throughout preparation.
- Vercel's managed Bun 1.4.x build currently supplies Bun 1.4.4. All 169 release tests and the local production-startup/CSV check passed on both Bun 1.4.4 and 1.4.5. The engine/launcher minimum was aligned to 1.4.4; the preferred local package-manager version remains 1.4.5.
- A staged production build passed desktop/mobile, accessibility, footer and asset checks before promotion. The final version differs only in version compatibility metadata, launcher guidance and the verification script; its generated CSS hashes exactly matched the tested candidate. Ten final staged page checks passed before moving the custom domain.

The deployment input inventory contained 241 files and no private environment files, database files, node_modules or test results. Styling compiler sources were present. Production environment values and provider settings were not changed.

## Verification

| Check | Result |
| --- | --- |
| Exact release server suite | 169 passed on Bun 1.4.5 and on hosted-build patch 1.4.4 |
| Syntax/build checks | Passed; Tailwind compiles public and admin CSS |
| Local production-mode check | 54 EJS templates, 18 page checks and isolated CSV acceptance passed |
| Local responsive/browser suite | 50 layouts, 20 axe scans, buyer journeys and 40 internal links passed |
| Local footer regression | 24 cases and mobile/desktop accessibility checks passed |
| Live responsive/SEO/company-details regression | 50 successful page checks at five widths, 20 site-owned axe scans, no page JavaScript errors |
| Live before/after style comparison | 14 page/viewport comparisons passed; matching typography and page dimensions |
| Additional live accessibility | 14 axe scans, including admin login, passed |
| Live footer/filtering regression | 24 cases using 9,755 supported generic filter selectors passed; links also render without JavaScript |
| Sitemap/private routes/security | All 25 sitemap URLs returned 200; three private routes redirected to sign-in; CSP and HSTS present |
| Assets/catalogue | Robots, sitemap, icon sprite and font bytes unchanged; Google viewer URL and direct PDF range delivery unchanged |
| Deployment runtime logs | Zero error/fatal entries returned during the final deployment-scoped verification query |

Live browser journeys verified mobile navigation, product selection and the browser-local quotation list, the Company Information accordion with and without JavaScript, and preserved legal identity. Successful enquiry persistence was exercised against isolated local test data, not by creating live business records or sending mail.

The hosted visual comparison allows four 8-bit colour levels for antialiasing, retains raw difference counts and requires fewer than 0.1% differing pixels after that tolerance. The largest live difference was approximately 0.032%. Typography and page geometry matched exactly. Instrument image bytes, computed styles and dimensions were independently compared and matched. Mobile homepage and desktop Contact screenshots were visually reviewed.

The live homepage Lighthouse lab run scored **97 performance, 100 accessibility, 100 best practices and 100 SEO**. This is one local-browser run against production, not field Core Web Vitals or an accessibility certification. The runner completed successfully, with the existing Edge temporary-profile cleanup warning after writing the reports.

## Existing limits

Google's embedded PDF viewer still reports its existing `aria-prohibited-attr` finding. Site-owned catalogue scans exclude only that separately controlled iframe; full findings are retained. The direct PDF alternative remains available. No complete accessibility-compliance claim is made.

External SMTP delivery was not exercised. Existing development-only Lighthouse dependency advisories remain a separate maintenance item. No broader dependency upgrade or catalogue-viewer redesign was included.

## Evidence and recovery

Evidence is under `test-results/bun-tailwind-release/` in the workspace: before/after screenshots and reports, candidate/final staged checks, local/host-patch test logs, build output, promotion receipt, alias binding, HTTP checks and deployment-scoped runtime log summaries. Live broad regression results are also in `test-results/brand-neutrality-live/`, and the Lighthouse reports are in `test-results/lighthouse/`.

Recovery point: previous production deployment `dpl_CUqkh3iR6CehG7civX6ESxUS4xYg`, source `db7588f147deeb1f6e14e0deac52f5d4f699368f`. No rollback was needed. Because this release changes no database schema, the previous production deployment remains the immediate application recovery point.
