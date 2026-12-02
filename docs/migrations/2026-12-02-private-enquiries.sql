-- Applied through Supabase apply_migration as protect_backend_enquiry_tables_with_rls.
-- These are backend-only tables. The verified website role postgres owns them
-- and has BYPASSRLS; anon/authenticated API clients have no allowed policies.
-- No FORCE ROW LEVEL SECURITY, credential change or data rewrite.
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relname IN ('se_rfqs','se_rate_limits')
  AND pg_get_userbyid(c.relowner)<>'postgres') THEN
  RAISE EXCEPTION 'Unexpected table owner; review access before changing RLS';
 END IF;
 IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public'
  AND tablename IN ('se_rfqs','se_rate_limits')) THEN
  RAISE EXCEPTION 'Existing policies require explicit review';
 END IF;
END $$;
ALTER TABLE public.se_rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.se_rate_limits ENABLE ROW LEVEL SECURITY;
