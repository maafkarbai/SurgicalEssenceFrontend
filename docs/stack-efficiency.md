# Stack efficiency — 4 December 2026

Implemented sequentially in the existing Express/EJS application. This release contains only the stack changes on top of production commit 799eaeb; unreleased XLSX work is excluded. No database migration is needed.

## 1. Compression

The `compression` middleware negotiates gzip/Brotli/deflate for compressible public responses of at least 1 KiB. It defaults to enabled on standalone Node hosts and disabled when `VERCEL` is set, allowing Vercel's CDN to handle encoding. `COMPRESSION_ENABLED=true` or `false` overrides that default; leave it blank for automatic selection.

Only GET/HEAD responses are eligible. Admin, account, quotation and internal-worker paths, responses setting cookies and `Cache-Control: no-store` responses bypass application compression. The middleware also respects `no-transform` and content type. This does not change cache policy or turn private responses into public responses. The platform's compression policy is separate.

Tests cover negotiated public HTML, identity clients, explicit opt-out, Vercel defaults and private forms.

## 2. PostgreSQL pooling

`createPostgresStore` already constructs one `pg.Pool` per store and reuses it for the RFQ and CMS repositories. Existing limits remain: three connections per pool, 10-second connection timeout and 10-second idle timeout. Transactions continue to check out one client and release it in `finally`; store shutdown calls `pool.end()`.

Added an idle-client `error` handler that records `postgres_pool_error` with a bounded diagnostic code. It does not log raw database error messages or connection URLs. The three-connection cap applies per running instance, not globally across deployments.

Tests exercise the actual pool's error event without opening a live connection and use pg-mem for RFQ persistence, deduplication, durable limits and outbox behavior. Production database load and throughput have not been benchmarked.

## 3. Pino

`src/logger.js` provides a shared JSON logger writing to stderr. Existing startup, quotation, catalogue, admin, import, bulk-publication and notification failure logs now use Pino. Existing operational event names are retained where present.

Each HTTP request gets a generated correlation ID. Completion logs include the method, registered route pattern, status and duration in milliseconds. Raw URLs, query values, route parameter values, request bodies, headers and client IPs are not collected. Error events in a request share its correlation ID.

Runtime callers use fixed event names and bounded error codes. Defensive redaction covers common credential/payload fields; error serialization omits raw messages and stacks. Message text is redacted, so use structured `event` fields when adding logs. Do not add personal data or secrets under arbitrary new fields.

`LOG_LEVEL=info` includes routine request timings. Set `LOG_LEVEL=warn` to retain warnings/errors while suppressing routine request logs. Other supported values are `trace`, `debug`, `error`, `fatal` and `silent`. Logging does not require a hosted service. Configure retention in the hosting platform.

Tests cover JSON output, secret redaction, request timings/correlation, query/body exclusion, level filtering and diagnostic events.

## Verification commands

```powershell
node --test tests/compression.test.js tests/logging.test.js tests/postgres.test.js tests/postgres-tls.test.js tests/cloud-outbox.test.js tests/business-info.test.js
npm test
npm run check
```

These changes add observability and avoid unnecessary work; they do not establish a measured production speed improvement.

Local verification: `npm test` passed all 163 release tests with no failures or skips. `npm run check:production` passed (49 templates, 15 pages and the synthetic CSV workflow). `npm run check` and syntax checks for every additional changed runtime module passed. Node 22 emits its existing experimental SQLite warning. The release lockfile also patches cross-spawn to a non-vulnerable compatible version; npm audit reported zero known vulnerabilities. No live PostgreSQL load test was performed. Hosted release verification is recorded separately.
