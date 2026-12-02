-- Additive application bootstrap; all tables protected in the same atomic statement.
DO $bootstrap$
BEGIN
IF current_user <> 'postgres' OR NOT (SELECT rolbypassrls FROM pg_roles WHERE rolname=current_user) THEN RAISE EXCEPTION 'Expected trusted server owner postgres with BYPASSRLS'; END IF;
CREATE TABLE IF NOT EXISTS se_rfqs(id TEXT PRIMARY KEY, request_key TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL, created_at BIGINT NOT NULL, payload JSONB NOT NULL, notification_status TEXT NOT NULL DEFAULT 'pending');
    CREATE INDEX IF NOT EXISTS se_rfq_fingerprint ON se_rfqs(fingerprint,created_at);
    CREATE TABLE IF NOT EXISTS se_rfq_outbox(
     rfq_id TEXT PRIMARY KEY REFERENCES se_rfqs(id) ON DELETE CASCADE,
     attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at BIGINT NOT NULL DEFAULT 0,
     lease_token TEXT, lease_until BIGINT, last_error_code TEXT, sent_at BIGINT
    );
    CREATE INDEX IF NOT EXISTS se_rfq_outbox_due ON se_rfq_outbox(next_attempt_at,lease_until);
    CREATE TABLE IF NOT EXISTS se_rate_limits(ip_hash TEXT PRIMARY KEY,count INTEGER NOT NULL,expires BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_cms_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS se_cms_categories (
 id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
 priority INTEGER NOT NULL DEFAULT 0, payload TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1, created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS se_cms_products (
 id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 category_id TEXT NOT NULL REFERENCES se_cms_categories(id),
 status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
 featured INTEGER NOT NULL DEFAULT 0, priority INTEGER NOT NULL DEFAULT 0,
 payload TEXT NOT NULL, search_text TEXT NOT NULL DEFAULT '', revision INTEGER NOT NULL DEFAULT 1,
 created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS se_cms_product_code_ci ON se_cms_products(lower(code));
CREATE INDEX IF NOT EXISTS se_cms_product_listing ON se_cms_products(status,category_id,priority);
CREATE TABLE IF NOT EXISTS se_cms_media (
 id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, payload TEXT NOT NULL, created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS se_cms_product_images (
 id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES se_cms_products(id) ON DELETE CASCADE,
 media_id TEXT REFERENCES se_cms_media(id), url TEXT NOT NULL,
 small_url TEXT, medium_url TEXT, alt TEXT NOT NULL DEFAULT '', position INTEGER NOT NULL,
 UNIQUE(product_id,position)
);
CREATE INDEX IF NOT EXISTS se_cms_images_media ON se_cms_product_images(media_id);
CREATE TABLE IF NOT EXISTS se_cms_aliases (
 alias TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES se_cms_products(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS se_cms_redirects (
 slug TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES se_cms_products(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS se_cms_admins (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
 created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS se_cms_sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES se_cms_admins(id) ON DELETE CASCADE,
 csrf_token TEXT NOT NULL, expires_at BIGINT NOT NULL, created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS se_cms_session_expiry ON se_cms_sessions(expires_at);
CREATE TABLE IF NOT EXISTS se_cms_login_limits (
 key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, blocked_until BIGINT NOT NULL, window_start BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS se_cms_audit (
 id TEXT PRIMARY KEY, actor TEXT, action TEXT NOT NULL, entity_id TEXT,
 payload TEXT NOT NULL, created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS se_cms_audit_created ON se_cms_audit(created_at);
CREATE TABLE IF NOT EXISTS se_cms_login_attempts (
 id TEXT PRIMARY KEY, key TEXT NOT NULL, success INTEGER NOT NULL, ip TEXT, created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS se_cms_login_attempt_key ON se_cms_login_attempts(key,created_at);
CREATE TABLE IF NOT EXISTS se_cms_import_jobs (
 id TEXT PRIMARY KEY, admin_id TEXT NOT NULL, filename TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'staged', mode TEXT, config TEXT NOT NULL DEFAULT '{}', payload TEXT NOT NULL DEFAULT '{}',
 created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL, confirmed_at BIGINT, lease_until BIGINT, lease_owner TEXT
);
CREATE INDEX IF NOT EXISTS se_cms_import_owner ON se_cms_import_jobs(admin_id,created_at);
CREATE TABLE IF NOT EXISTS se_cms_import_rows (
 job_id TEXT NOT NULL REFERENCES se_cms_import_jobs(id) ON DELETE CASCADE, row_index INTEGER NOT NULL,
 source_row INTEGER NOT NULL, data TEXT NOT NULL, plan TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'pending', result TEXT NOT NULL DEFAULT '{}',
 PRIMARY KEY(job_id,row_index)
);
CREATE TABLE IF NOT EXISTS se_cms_import_chunks (
 job_id TEXT NOT NULL REFERENCES se_cms_import_jobs(id) ON DELETE CASCADE, upload_id TEXT NOT NULL, part_index INTEGER NOT NULL,
 data TEXT NOT NULL, byte_size INTEGER NOT NULL, total_parts INTEGER NOT NULL, kind TEXT NOT NULL, filename TEXT NOT NULL, created_at BIGINT NOT NULL,
 PRIMARY KEY(job_id,upload_id,part_index)
);
CREATE TABLE IF NOT EXISTS se_cms_import_media (
 job_id TEXT NOT NULL REFERENCES se_cms_import_jobs(id) ON DELETE CASCADE,
 hash TEXT NOT NULL, media_id TEXT NOT NULL REFERENCES se_cms_media(id),
 PRIMARY KEY(job_id,hash)
);
CREATE TABLE IF NOT EXISTS se_cms_publish_jobs (
 id TEXT PRIMARY KEY, admin_id TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('preview','running','complete','cancelled')),
 total INTEGER NOT NULL, eligible INTEGER NOT NULL, filters TEXT NOT NULL,
 created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS se_cms_publish_owner ON se_cms_publish_jobs(admin_id,created_at);
CREATE TABLE IF NOT EXISTS se_cms_publish_rows (
 job_id TEXT NOT NULL REFERENCES se_cms_publish_jobs(id) ON DELETE CASCADE,
 row_index INTEGER NOT NULL, product_id TEXT NOT NULL, revision INTEGER NOT NULL,
 code TEXT NOT NULL, name TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published','skipped','failed')),
 reason TEXT NOT NULL DEFAULT '', PRIMARY KEY(job_id,row_index), UNIQUE(job_id,product_id)
);
CREATE INDEX IF NOT EXISTS se_cms_publish_pending ON se_cms_publish_rows(job_id,status,row_index);

CREATE TABLE IF NOT EXISTS se_eng_buyers(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password_hash TEXT NOT NULL,created_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_eng_sessions(hash TEXT PRIMARY KEY,buyer_id TEXT NOT NULL REFERENCES se_eng_buyers(id),csrf TEXT NOT NULL,expires_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_eng_quotes(reference TEXT PRIMARY KEY,buyer_id TEXT NOT NULL REFERENCES se_eng_buyers(id),summary TEXT NOT NULL,created_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_eng_attempts(key TEXT PRIMARY KEY,count INTEGER NOT NULL,expires_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_eng_press(id TEXT PRIMARY KEY,slug TEXT UNIQUE NOT NULL,title TEXT NOT NULL,content TEXT NOT NULL,status TEXT NOT NULL,revision INTEGER NOT NULL,created_at BIGINT NOT NULL,updated_at BIGINT NOT NULL,published_at BIGINT);
CREATE TABLE IF NOT EXISTS se_eng_audit(id TEXT PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,entity_id TEXT NOT NULL,created_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_sales_pipeline(rfq_id TEXT PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('NEW','CONTACTED','NEGOTIATION','CLOSED')),notes TEXT NOT NULL DEFAULT '',updated_at BIGINT NOT NULL,updated_by TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS se_sales_audit(id TEXT PRIMARY KEY,rfq_id TEXT NOT NULL,previous_status TEXT NOT NULL,status TEXT NOT NULL,notes TEXT NOT NULL,actor TEXT NOT NULL,created_at BIGINT NOT NULL);
 CREATE INDEX IF NOT EXISTS se_sales_audit_rfq ON se_sales_audit(rfq_id,created_at);
 CREATE TABLE IF NOT EXISTS se_sales_export_audit(id TEXT PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,kind TEXT NOT NULL,filters TEXT NOT NULL,row_count BIGINT NOT NULL,created_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS se_newsletter (email TEXT PRIMARY KEY, active INTEGER NOT NULL, consent_at BIGINT NOT NULL, token_hash TEXT NOT NULL, updated_at BIGINT NOT NULL);
ALTER TABLE public.se_cms_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_import_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_import_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_import_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_login_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_publish_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_publish_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_cms_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_press ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_eng_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_newsletter ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_rfq_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_sales_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_sales_export_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_sales_pipeline ENABLE ROW LEVEL SECURITY;
END
$bootstrap$;
