# Production legal/contact release — 2 December 2026

Subsequent database follow-up: the paused project was restored, enquiry access protected and verified TLS deployed as commit `efc61ad`, production `dpl_8jPSexNYEXLw3zcpeDGJCmBd3DBN`. See [database repair verification](cloud-database-repair-2026-12-02.md). The historical database blocker below has been resolved; full feature deployment remains a separate migration/access-control acceptance step.

The user explicitly authorized deployment. Legal/policy pages, proprietor identity and contact information were released to **https://surgicalessence.com** using the working production backend. This release does not promote the full local consolidated backend.

## Release identity

- Vercel project `surgicalessencefrontend`, `prj_SFPD9qvhFOFtIkmUiO7bIMIX99J8`, team `abdullafarooqs-projects`.
- Final commit `512ee48810d414e4569930ecb993b58223d9b560`, branch `codex/legal-production-20261202`, fast-forwarded to existing production `master`. Initial release commit `9d1cb46571ef9609f43f66bb55b9b93ce5a9ce53` was followed by two hub-summary wording corrections to remove unavailable account/sign-in references.
- Final production deployment `dpl_FSdsCiynxbTGpcZj6jPm5YTLDMLk` is READY; `surgicalessence.com` and existing Vercel production aliases are assigned. Final custom-domain checks passed after this deployment.
- Verified preview `dpl_HrQAtumV36AffW996TwAubN6wJoR` built the initial release commit and passed11 hosted GET checks before production. Deployment `dpl_ASuk7ANQcPVmV8ndkB7EPr5rjuke` applied the explicit production SITE_URL before the final wording correction.
- Prior production/recovery point `dpl_3CmhVcT8oRFnPxNDuCN5MBhyzn3z`, commit `034f3b120e1d2d1d5ff8b227879a8c53b87c4a6c`.

## Released behavior

The legal hub, privacy, website terms, quotation/supply information, product/regulatory guidance and cookie/storage notice are public. Footer, sitemap and RFQ notice links are included. Ahmed Bilal is identified as the owner-confirmed sole proprietor trading as Surgical Essence, registered in Sialkot. The contact phone is +92 303 602 9756 with tel:+923036029756 links.

The production notices describe the deployed enquiry/quote-list service. They omit disclosures for pending accounts, newsletter preferences, sales administration and buyer CSV functionality; those have not been activated on production. The authoritative root application retains its complete notices for those locally implemented features. No unsupported registration number, tax identifier, commercial promise or legal-compliance certification was added.

No backend dependency/schema, database credential, mail worker, scheduler or business record was changed. Public production `SITE_URL` was explicitly configured as `https://surgicalessence.com` after live verification found the fallback Vercel hostname in canonical/sitemap URLs. The same commit was rebuilt with that setting. The preview SITE_URL was retained; no other environment setting was changed.

## Actual verification

The exact production-compatible source passed14 server tests and syntax checks. The legal suite passed18 responsive checks,12 axe scans,9 internal links and no-JS navigation. The original public browser suite passed45 responsive checks,18 axe scans,32 internal links and JS/no-JS enquiry/quote-list journeys. These tests used temporary synthetic databases; the root consolidated app's separate153-test result must not be substituted for this release's test count.

Vercel builds completed successfully. Read-only custom-domain verification passed13 public pages, canonical URLs, the sitemap's new legal URLs, owner/contact content, mobile menu and footer navigation. Eight responsive checks and eight axe scans at375/1440px under a dark device preference passed with light styling and zero browser errors. Live enquiries were not submitted; cloud notification or enquiry-database health is not inferred from these page checks.

Evidence: `tmp/legal-release-{red,green,suite,check,browser,existing-browser}.txt`, `tmp/legal-preview-verification.json`, `tmp/legal-live-check.txt`, `tmp/legal-hosted-production.json`, and screenshots in `test-results/production-legal/`. Release source is isolated in `.repo-legal-release`; root source and real local records are preserved, and this directory is excluded from future root uploads.

## Remaining scope

The consolidated backend preview `dpl_8UzRpafVpXPhW46Yyvx5CuJ9Wq1Q` still returned HTTP503 on2 December and was not promoted. Full CMS/accounts/sales/newsletter/CSV/provenance/SEO feature deployment remains pending its database repair and hosted acceptance. Prior logs reported PostgreSQL XX000; this release rechecked HTTP failure without retrieving credentials or changing the database.

Business/legal completion remains partial: registration evidence/full address confirmation, retention and processor/transfer decisions, product-specific regulatory/advertising evidence and legal review remain tracked in [legal readiness](legal-readiness.md). Published legal pages are not a guarantee of legal compliance.
