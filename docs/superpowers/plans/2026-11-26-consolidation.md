# Consolidation execution plan — 26 November 2026

User direction: one SE App project; restored older source; do the consolidation and delete old folder. This authorizes the recommended design and execution without further review gates.

1. Preserve old project source, assets, Git and private configuration in a hash-verified recovery ZIP outside active project, excluding only reproducible dependencies/build caches. Preserve current SE App source baseline separately. Inventory real features, do not trust phase checklists blindly.
2. Test and implement sitemap/canonical/category/indexing improvements in existing Express app. Validate against current official Google guidance.
3. Test and port buyer account/history and press release management; adapt security to current sessions/CSRF and preserve source-review policy.
4. Test and port admin enquiries/quote pipeline, notes, dashboard and CSV export using immutable accepted RFQ records and additive sidecar data.
5. Test and implement dedicated distributor/contact/catalogue journeys, catalogue-request intent, optional configured WhatsApp, related products and newsletter consent storage using existing stack. Preserve unknown technical claims rather than invent filters/materials/certifications.
6. Wire modules and shared navigation, validate all integrations in isolated databases; retain legacy redirects where meaningful and current source review.
7. Record parity decisions and provider-dependent limits; run full server suite, browser journeys and responsive/accessibility checks. Independent final review; fix material findings.
8. Reconcile backup manifest against restored old source and verify resolved exact old path before native PowerShell deletion. Only remove old folder after all unique work recoverable and tests green. Confirm one active project remains.

Review focus: no cross-buyer enquiry access; no unauthenticated admin data/export; no newsletter email or subscription without explicit consent; draft/unreviewed content absent from public discovery; XML escaping and canonical page boundaries; SQLite and cloud persistence work; no credentials archived in deployed assets; no fabricated business claims. Live provider data migration and email activation require real acceptance evidence and are not silently claimed.

Root is not a Git checkout, so isolated backups replace branch/worktree and commit steps. Delegation: SEO, sales and accounts/content have disjoint modules, with parent integrating shared routes/navigation. Real application records remain untouched by tests. Ledger and final verification live in docs/consolidation.md.
