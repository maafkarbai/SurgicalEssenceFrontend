# Cloud database repair — 2 December 2026

**Repaired and verified in production.** The existing Supabase SurgicalEssence project was paused. Restored it through the connected Supabase account, verified both configured connections, secured the existing enquiry tables and deployed verified TLS support to the current production backend. The full consolidated feature upgrade was not promoted or initialized as part of this repair.

## Cause and repair

Project `sdgofwskwxaskxcujeco` in ap-northeast-1 was INACTIVE. Supabase security/performance/health checks were unavailable in that state. Both encrypted Vercel DATABASE_URL (transaction pooler6543) and DIRECT_URL (session pooler5432) returned PostgreSQL XX000 `(ENOTFOUND) tenant/user [redacted] not found` before queries. DIRECT_URL was also a pooler endpoint. Provider access established that pausing, rather than a proven incorrect password or guessed endpoint, was the immediate cause. The normal restore moved through COMING_UP/RESTORING to ACTIVE_HEALTHY. Both existing URL values and passwords were retained.

Both URLs were then confirmed to match the intended project and connect as postgres with BYPASSRLS. Client TLS verification with only the system trust store rejected the provider chain. Bundled Supabase's public Root2021 CA and added `src/postgres-tls.js`, preserving certificate and hostname validation (`rejectUnauthorized:true`) for Supabase hosts. Conflicting SSL URL parameters cannot override the verified configuration; other providers retain their prior configuration. No disabled certificate validation, custom hostname bypass or secret disclosure is used. The public certificate is explicitly bundled by vercel.json; source, fingerprint and expiry are in certs/README.md.

Verified TLS from Vercel succeeds for both configured URLs with `encrypted:true`, `authorized:true`, and expected-project match. The pooler's `pg_stat_ssl` field describes its backend hop, not the Node client socket; that field alone must not be used to assert whether client TLS is active.

## Privacy and record preservation

Read-only inspection found2 existing enquiries and1 rate-limit row. An anonymous API role could read both enquiries because RLS was disabled. Before changing access, confirmed table ownership, absence of policies/custom triggers, and the actual Vercel server role postgres with BYPASSRLS. Applied the narrow migration `protect_backend_enquiry_tables_with_rls` to se_rfqs and se_rate_limits only. No FORCE RLS or public policies were added. This preserves trusted server access while denying anonymous and browser-authenticated clients. Migration SQL is recorded at docs/migrations/2026-12-02-private-enquiries.sql.

Anonymous visibility changed from2 to0; authenticated visibility is0. A synthetic server-role insert was visible inside its transaction, then rolled back; persisted test rows0. Existing row fingerprints are unchanged:

| Table | Rows | Before/after digest |
| --- | --- | --- |
| se_rfqs | 2 | 60d2f34585d73f77daa48ac832d6e6e0 |
| se_rate_limits | 1 | 2589243e3c11cd91ccac3cad8816c4eb |

No enquiry payload or personal details were printed. Supabase's post-repair security/performance/health checks completed with no warning-or-higher findings. This is the scope of those checks, not a universal security/compliance certification. All5 actual local business-table hashes also match the earlier baseline.

## Production and tests

Production commit `efc61adc2c597ce3870c116ddbaa914dc8f382a0`, existing master/release branch. Deployment `dpl_8jPSexNYEXLw3zcpeDGJCmBd3DBN` is READY with surgicalessence.com and existing production aliases. Previous production recovery point: `dpl_FSdsCiynxbTGpcZj6jPm5YTLDMLk`, commit512ee48. Current UI/legal/contact behavior is retained; no new backend feature suite was activated.

- Root consolidated server suite155/155, syntax and production runtime/template check passed (49 templates,15 pages, synthetic CSV workflow). Express/EJS has no separate compilation build step.
- Exact production-compatible release suite16/16 and syntax passed.
- Isolated diagnostic/helper tests6/6 passed after meaningful failing tests for auth/redaction, TLS enforcement and project/role checks.
- Hosted negative TLS control rejected the chain without provider trust; the same verified configuration with the public CA connected successfully on both ports.
- Read-only live checks after deployment:13 pages/canonical URLs, sitemap, owner/phone,8 responsive and8 axe checks,0 browser errors. No real HTTP enquiry or external email was submitted.
- Evidence: tmp/db-connectivity-result.json (failure), tmp/db-verified-client-tls-with-ca.json (success), tmp/cloud-repair-{suite,check,production,release-suite,release-check,live-check}.txt, tmp/legal-hosted-cloud-repair.json, tmp/cloud-repair-local-preservation.json, tmp/db-diagnostic-disabled.json.

## Diagnostic handling and remaining scope

Diagnostic code was isolated on `codex/database-diagnostics-20261202`, never merged into production. Its branch-only credential has been cleared, the replacement branch endpoint rejects the former token with401, and the local temporary token was removed. Older immutable diagnostic preview builds retain their original protected environment snapshots under Vercel retention; they require the unprinted256-bit token. The current connector cannot delete deployments and the CLI has no authenticated session, so those historical preview builds were not deleted. Remove them through the Vercel dashboard when managing preview retention. No database credential was retrieved or reset to perform diagnostics.

The database connection blocker is resolved. Full CMS/accounts/sales/newsletter/CSV/provenance feature deployment still needs a separate hosted startup/migration/access-control review; this repair intentionally did not create their additional tables or replace current production business data. No paid plan, automatic keepalive traffic, scheduler or mail activation was configured. The exact reason the project was originally paused was not established; review the project's operational/plan policy to prevent recurrence.

Primary provider references: [paused projects](https://supabase.com/docs/guides/platform/free-project-pausing), [pooler tenant errors](https://supabase.com/kb/troubleshooting/tenant-or-user-not-found), [verified SSL configuration](https://supabase.com/docs/guides/platform/ssl-enforcement), [pooler pg_stat_ssl interpretation](https://supabase.com/kb/troubleshooting/pg_stat_ssl-shows-ssl-false-when-connecting-via-the-connection-pooler-59edc3), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
