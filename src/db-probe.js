import pg from 'pg';
import {postgresConnectionOptions} from './postgres-tls.js';
import {createHash,timingSafeEqual} from 'node:crypto';

// Temporary authenticated diagnostics: never run application migrations or return credentials.
export function safeError(error,connectionString){
 let message=String(error?.message||'Connection failed');
 const secrets=[connectionString];try{const u=new URL(connectionString);secrets.push(u.username,u.password,u.hostname,decodeURIComponent(u.username),decodeURIComponent(u.password));}catch{}
 for(const secret of secrets.filter(s=>s&&s.length>2).sort((a,b)=>b.length-a.length))message=message.split(secret).join('[redacted]');
 message=message.replace(/postgres(?:ql)?:\/\/[^\s]+/gi,'[connection redacted]').replace(/[\x00-\x1f\x7f]/g,' ').slice(0,240);
 return {code:/^[A-Z0-9_]{1,30}$/.test(error?.code||'')?error.code:'UNAVAILABLE',message};
}
function metadata(value){try{const u=new URL(value);return {configured:true,provider:/supabase\.(?:co|com)$/.test(u.hostname)?'supabase':/neon\.tech$/.test(u.hostname)?'neon':/prisma\.(?:io|net)$/.test(u.hostname)?'prisma':'other',port:u.port||'5432',pooled:/pooler|pool|pgbouncer/i.test(u.hostname),usernameHasProjectSuffix:u.username.includes('.'),sslmode:u.searchParams.get('sslmode')||'default'};}catch{return {configured:Boolean(value),validUrl:false};}}
export function createProbeHandler({env=process.env,Client=pg.Client}={}){return async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');res.setHeader('X-Robots-Tag','noindex, nofollow');
 const expected=env.DB_DIAGNOSTIC_TOKEN,provided=req.headers.authorization||'',hash=s=>createHash('sha256').update(s).digest();
 if(!expected||!timingSafeEqual(hash(provided),hash('Bearer '+expected))){res.statusCode=401;return res.end(JSON.stringify({ok:false}));}
 if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({ok:false}));}
 const results=[];
 for(const key of ['DATABASE_URL','DIRECT_URL']){
  const value=env[key],result={key,...metadata(value)};const expectedProject=req.headers['x-expected-project'];if(value&&typeof expectedProject==='string'&&/^[a-z0-9]{1,64}$/.test(expectedProject)){try{result.projectMatchesExpected=decodeURIComponent(new URL(value).username).endsWith('.'+expectedProject);}catch{result.projectMatchesExpected=false;}}if(!value){results.push(result);continue;}
  let client,phase='construct';
  try{client=new Client({...postgresConnectionOptions(value),connectionTimeoutMillis:6000,query_timeout:4000,statement_timeout:3000,...(req.headers['x-verify-tls']==='yes'&&!postgresConnectionOptions(value).ssl?{ssl:{rejectUnauthorized:true}}:{})});phase='connect';await client.connect();phase='read';await client.query('BEGIN READ ONLY');await client.query('SELECT 1 AS ok');const info=await client.query("SELECT current_user AS database_role, (SELECT rolbypassrls FROM pg_roles WHERE rolname=current_user) AS bypass_rls, COALESCE((SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()),false) AS tls, has_schema_privilege(current_user,'public','USAGE') AS schema_usage, has_schema_privilege(current_user,'public','CREATE') AS schema_create, to_regclass('public.se_rfqs')::text AS rfq_table, to_regclass('public.se_cms_products')::text AS product_table");result.ok=true;result.clientTls={encrypted:Boolean(client.connection?.stream?.encrypted),authorized:Boolean(client.connection?.stream?.authorized)};result.access=info.rows[0];await client.query('ROLLBACK');}
  catch(error){result.ok=false;result.phase=phase;result.error=safeError(error,value);}
  finally{if(client)try{await client.end();}catch{}}
  results.push(result);
 }
 res.statusCode=200;return res.end(JSON.stringify({ok:results.some(r=>r.ok),sameConfiguredUrl:Boolean(env.DATABASE_URL&&env.DATABASE_URL===env.DIRECT_URL),results}));
};}
