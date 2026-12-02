# Incremental development decisions

## BI-P0-001 — Shared supplier contact profile, 25 November 2026

Intent: prevent conflicting buyer contact information without changing the established application or publishing unverified legal claims. The user's continuation specification authorizes selecting and implementing the smallest actionable improvement; no redesign or deployment is included.

Approach selected: reuse Express application locals and existing escaped EJS fields. `src/business-info.js` is the immutable server-side source for sourced trading name, email, telephone and address. It contains no credentials, certifications, invented legalName, capacity or commercial promises. Existing metadata descriptions use the same location. Early catalogue errors read the profile before CMS readiness and explicitly escape HTML.

Alternatives: database-managed settings would require a new editable administrative workflow and validation for a small stable record; environment variables would scatter a structured address across hosting configuration and risk partial overrides. Neither is necessary. Continue to use the existing environment for SMTP sender/recipient credentials: those are operational notification settings, not automatically the public sales contact.

Constraints: preserve design, canonical routes, product data, RFQ acceptance, privacy wording and deployment configuration. Centralizing existing information does not verify its truth; owner confirmation remains required. Trading-name references in editorial copy and logo assets retain the established brand.

Plan executed: inspect existing claims/docs/history and current database read-only; write failing rendered-page/failure-path tests; add shared profile and replace duplicated contact/location fields; run focused/full tests, syntax and browser checks; update status, gap matrix and content register.

Next design boundary: product evidence verification must be shared across CMS edit, import and bulk publishing. Source files currently hold richer provenance than the product importer. Do not silently infer verified status from `published`, automatically unpublish current owner records, or import more extracted rows as verified. Preserve records and provide explicit evidence review before subsequent publication work.


## BI-P0-002 — Source evidence before publication, 25 November 2026

Continue the tracker-designated next task in the existing workspace under the user's explicit implementation instruction. Reuse product JSON payloads and current authenticated editor; introduce no table, framework, service or separate verification dashboard.

Selected design: source metadata and server-issued review `{status, reviewedBy, reviewedAt, fingerprint}` live in the existing product payload. A canonical fingerprint covers SKU/name/category, technical and descriptive content, catalogue/source pages, evidence notes and image order/URLs/alt text. Slug, SEO metadata, feature flag and display priority are outside the source review scope. Review/revoke/invalidation events and evidence snapshots use the existing audit table. Source review means an administrator compared the content and image against the source; it is neither independent certification nor regulatory approval.

Alternatives: requiring only a checkbox would leave stale approval after specification/image changes; a separate review database/dashboard would duplicate existing revision, access-control and audit mechanisms. Payload metadata plus one shared fingerprint rule is the smallest complete change. No stored legacy row is rewritten or automatically trusted. Existing published visibility is retained to preserve owner changes; the next published save is gated, even for an old record. Archive and draft saves remain available.

All manual published saves and import commits validate inside the existing transaction; failed reviews roll back product/gallery/category/audit writes. Bulk previews count reviewed drafts only, then bounded execution rechecks review and revision/category state. Import previews surface errors early; the authoritative commit check also protects pre-upgrade jobs. CSV can carry provenance, but cannot approve review. A published reviewed record may receive unchanged source content/SEO edits via import; source-changing or unreviewed imports must explicitly target draft, then be reviewed separately.

Plan executed: baseline backups and read-only business-record hashes; failing source-review tests; shared rule and editor/import integration; adapt existing synthetic publication fixtures to explicit review; server and browser regressions, production-mode startup/template rendering, record-preservation check; document operator steps and remaining business evidence.


## BI-P0-003 — Cloud RFQ outbox infrastructure, 25 November 2026

Continue the next tracker item using existing PostgreSQL, Express and Nodemailer. Source review and all other completed work remain untouched. The selected approach is a durable sidecar outbox table plus an authenticated bounded HTTP worker. Alternatives were inline SMTP during public acceptance (couples buyer success to mail/network failures), a cloud setInterval worker (does not survive serverless suspension), or a new queue/mail provider (unnecessary external service). Existing SQLite notification behaviour is retained.

New RFQs and outbox entries commit atomically. Bounded legacy discovery queues pending pre-upgrade records only at worker invocation. Conditional claims check both lease expiry and current pending status; token/expiry fences protect completion. One message per invocation, two-minute lease, SMTP deadline/socket cancellation and capped exponential retry protect recoverability. Acknowledgement and RFQ sent status commit atomically. At-least-once semantics are explicit; stable Message-ID is not treated as guaranteed deduplication.

The worker is mounted before catalogue middleware and accepts only secret-authenticated GET/POST requests. It uses deployment-only sender/recipient and no request-body content. Failure logs omit SMTP details and credentials. Enabling requires an explicit environment flag, a private bearer secret and approved SMTP settings. No active cron entry is inserted into existing deployment configuration: the current plan/frequency and live backlog approval are unknown. A concrete native Vercel cron fragment and activation/monitoring instructions are supplied for the final authorized deployment step. New Vercel Schedules APIs were not introduced.

An independent review found that Nodemailer's non-pooled close does not abort its active connection. The cloud-specific transport now retains a socket through the documented getSocket option and destroys it at deadline, leaving TLS negotiation/certificate validation to Nodemailer. A real stalled-loopback regression failed before this fix and passed after it. The existing local worker shares SMTP configuration without adopting the cloud lease protocol.

Tests use pg-mem and a real loopback SMTP sink plus controlled failure transports. Database MVCC/provider latency and real TLS/provider/inbox delivery remain staging acceptance items. SMTP is bounded separately from the existing function's overall 30-second budget; interrupted DB work is recovered through leases.


## BI-P2-001a — Repeatable source-evidence preparation, 25 November 2026

Continue the tracker-designated independent catalogue task while live mail activation and authentic manufacturing evidence remain business-blocked. Reuse the existing extraction outputs, CSV/parser/ZIP helpers, CMS source fields and authenticated import workflow. No new extractor, framework, database or upload endpoint is introduced.

Selected design: a local command reads the fixed extraction-package files, checks/join evidence in memory under the existing size limits, and writes a fresh review package only after validation. Alternatives were manual spreadsheet joins (not repeatable and prone to losing references/conflicts) or a parallel web importer (duplicates current preview/confirmation/authentication). A deterministic CLI producing ordinary current-format draft CSVs is the smallest complete bridge.

Exact original fields, including leading-zero references and unknown blank materials, remain intact. Source document/page and unreviewed notes/image evidence come from matching sidecar records; full raw data and all review flags stay in JSON. Conflict, duplicate, missing/ambiguous image/source/page, source-text-reference and field-limit problems withhold the whole row. Page-wide flags conservatively affect every product on that source page; SKU flags are applied across catalogues. No confidence score or inferred approval replaces human source comparison.

Files split per category and at importer limits; an unchanged input snapshot yields matching output hashes. Reports use spreadsheet-safe CSV. Import CSV deliberately preserves exact source text and must be inspected through the existing CMS parser/preview rather than enabling spreadsheet formulas. Output is a fresh exclusive directory outside the source package, with a completion report written last. Partial writes are never automatically deleted or mistaken for completed output. No network fetch or database connection occurs in preparation.

Generated evidence package and isolated tests make the change reviewable without changing any of the 257 real published products. Actual import remains the existing authenticated, explicit preview/confirmation process. The source-review gate remains authoritative for publication; no output includes a review action or server approval.

Final review refinements: resolve physical source/output parents and exact parent-segment boundaries so symlinks/junctions and dot-prefixed children cannot place output inside the source package. Withhold all effective slug collisions before splitting, matching the current importer's SKU-to-slug rule. Explicitly quote standalone CR/LF characters in import/report cells so parsers that recognize all standard line endings preserve record boundaries. Original data values remain unchanged.

## BI-P3-001a — Buyer CSV intake, 27 November 2026

The previous tracker designated buyer CSV intake as the next independent software task after provenance staging. P0 mail activation/cloud database acceptance and supplier evidence remain external blockers. Existing consolidated accounts, sales, distributor and light-theme/icon features were recognized and preserved; stale matrix entries were reconciled without rebuilding them.

Reuse installed csv-parse, Multer memory storage, Express/EJS and existing RFQ payloads. A strict shared canonical row contract validates CSV, confirmed hidden fields and final submission. No new schema, dependency, file store or parallel importer. Buyer rows are literal unverified requirements, never catalogue publication evidence. Preserve text/leading zeros and blank quantities; reject ambiguous duplicates and invalid/oversized inputs all-or-nothing. Raw uploads remain transient; only final durable RFQs retain canonical rows.

Use upload → escaped preview → explicit confirmation → existing RFQ contact form → authoritative final acceptance. Manual and quote-list workflows coexist; progressive forms work without JavaScript. Sales detail/export, notification payload and account history preserve the same rows; ownership remains fixed at original authenticated acceptance. Formula-safe export uses the existing CSV cell encoder. No mail activation is implied by storing a request.

Independent review identified transport encoding overhead beyond the original 128 KiB JSON / 256 KiB form budgets. A reproduced failing route test justified increasing only bulk confirmation/final bodies to 256 KiB JSON / 512 KiB form; canonical row data remains 64 KiB and ordinary RFQ bodies 32 KiB. Final tests include long valid multibyte text and quoted CSV notes, plus excessive-body rejection.

Production verification uses a new repeatable temporary-data runtime/template check, since this project intentionally has no compilation/build step. This is local verification, not cloud acceptance. Native XLSX is the next independent subtask; PDF needs a separate bounded secure storage/validation design. No push or deployment was performed under this request.

## BI-P0-004 — Legal transparency, 2 December 2026

The user requested the previously suggested legal/policy pages. Reused the existing Express routes, shared business profile, EJS prose/shell, sitemap and light theme. Added a legal hub plus separate website terms, quotation/supply guidance, product/regulatory information and storage notice, and expanded privacy for the actual CSV/account/sales/preference behavior. Added notice links at data collection; no new blanket consent checkbox, marketing subscription, cookie/tracker or contract-acceptance database was introduced.

Treat the site as a B2B enquiry service: submitting a request does not itself confirm an order. Supply, warranty, return, shipping and jurisdiction terms are not invented; mandatory rights remain intact. Product guidance does not infer sterility, reusability, regulatory approval or manufacturing status. DRAP's 2025 advertising rules create a specific review item; B2B language is not assumed to exempt public advertising. Raw CSV retention, local browser storage and newsletter deactivation are described as implemented.

Asked for legal entity/owner, address, public registration facts and an approved retention period. Until provided, use existing trading contacts and explicitly disclose current until-removed storage. This is an honest implementation of available facts, not a legally complete controller/seller disclosure or a comprehensive compliance sign-off. Keep the overall objective partial and record owner/counsel/provider/product obligations in legal-readiness.md. No data deletion or production deployment is authorized by these content edits.

A small mobile footer adjustment keeps the expanded legal links readable without changing the site's visual direction. The regression failed before the fix and passed after it. Production verification remains temporary-data runtime/template checks because the app has no compilation build stage.

### Owner-confirmed business identity, 2 December 2026

The owner supplied Ahmed Bilal as proprietor, confirmed sole-proprietorship status and registration in Sialkot. Publish these facts through the shared business profile/legal/privacy notices while preserving Surgical Essence as the trading name. This is direct owner confirmation, not independent registry validation. No registration authority/number, tax identifier, certified address, incorporated-company status or regulatory approval is inferred. Remaining retention/provider/product/legal decisions are unchanged; no deployment.

### Production-compatible legal release, 2 December 2026

After explicit deployment authorization, rechecked the full backend preview and observed HTTP503. Release legal/owner/contact changes on the working production base instead of taking the site offline. Adapt live policy wording to actually deployed enquiry features; retain full feature-specific notices in the authoritative consolidated workspace. This release does not activate account, sales, newsletter, CMS or buyer CSV features.

Live verification showed production canonical/sitemap URLs used the fallback Vercel hostname. Configured only public production SITE_URL as https://surgicalessence.com and rebuilt; preview settings/credentials/providers unchanged. This also aligns origin-dependent enquiry behavior with the real custom domain. Keep the explicit production origin on future deployments. Verify through read-only pages and browser checks without creating real enquiries or claiming notification/database health.

### Cloud project restore and verified access, 2 December 2026

Authenticated provider inspection identified the existing SurgicalEssence project as paused. Restore that project instead of replacing the database, guessing endpoints or resetting a password. Keep both existing URL/password values and preserve stored enquiries. Both endpoints then matched the project and connected successfully.

Supabase uses its own CA: use the public Root2021 trust certificate with certificate/hostname verification, explicitly bundled for Vercel, and remove URL SSL flags that would override the verified configuration on Supabase hosts. Preserve other providers' settings. A system-trust-only negative control failed; the actual helper passed authenticated encrypted Vercel connections. Do not use pg_stat_ssl behind a pooler as proof of client-side encryption.

Private backend tables had broad API-role grants and disabled RLS. Before changing access, verified actual website role postgres owns the tables and has BYPASSRLS, and there were no existing policies/custom triggers. Enable RLS on just se_rfqs/se_rate_limits without FORCE or new public policies. Confirm anonymous/authenticated visibility0, trusted-server write/rollback success and unchanged row digests. This closes observed enquiry exposure while preserving established server access; future role changes require explicit policy review.

Deploy only the verified TLS repair on the current production backend; do not implicitly initialize/promote the full consolidated CMS/account/sales/CSV schema. Disable current diagnostic branch credentials and remove local token after verification; retain transparent reporting of immutable protected preview snapshots that require Vercel dashboard cleanup. See the repair report for exact deployment/source/test evidence.
