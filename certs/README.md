# Supabase PostgreSQL trust certificate

`supabase-root-2021.crt` is the public Supabase Root 2021 CA certificate, not a credential or private key. Downloaded over HTTPS on 2 December 2026 from https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt.

SHA-256 certificate fingerprint: `80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA`. Valid until 26 April 2031. Review provider trust rotation before replacing it.

`src/postgres-tls.js` uses this CA only for Supabase database/pooler hosts, with certificate and default Node hostname verification enabled. Other providers retain their existing configuration. The deployment bundles this file explicitly. No `rejectUnauthorized:false` or custom hostname bypass is used.

Official setup: https://supabase.com/docs/guides/platform/ssl-enforcement. Hosted verification showed both configured URLs connect with `encrypted:true` and `authorized:true`. The negative control using only system trust rejected the chain. `pg_stat_ssl` behind a pooler reports the pooler-to-database hop, not the application's TLS socket; do not mistake that field for the client-side handshake result.
