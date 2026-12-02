import {test} from 'node:test';
import assert from 'node:assert/strict';
import {X509Certificate} from 'node:crypto';
import {postgresConnectionOptions} from '../src/postgres-tls.js';
test('Supabase connections require the provider CA and verified TLS even if URL asks to disable verification',()=>{
 const value='postgresql://postgres.project:synthetic%21password@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?sslmode=disable&pgbouncer=true';
 const options=postgresConnectionOptions(value),url=new URL(options.connectionString);
 assert.equal(options.ssl.rejectUnauthorized,true);assert.equal(new X509Certificate(options.ssl.ca).ca,true);assert.match(new X509Certificate(options.ssl.ca).subject,/Supabase Root 2021 CA/);
 assert.equal(url.searchParams.has('sslmode'),false);assert.equal(url.searchParams.get('pgbouncer'),'true');assert.equal(url.password,'synthetic%21password');assert.equal(url.username,'postgres.project');
});
test('direct Supabase uses verified TLS while other providers retain their configured connection behavior',()=>{
 assert.equal(postgresConnectionOptions('postgresql://postgres:p@db.project.supabase.co:5432/postgres').ssl.rejectUnauthorized,true);
 for(const connectionString of ['postgresql://u:p@localhost/db','postgresql://u:p@pooler.supabase.com.attacker.test/db?sslmode=require'])assert.deepEqual(postgresConnectionOptions(connectionString),{connectionString});
});
