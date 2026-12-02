import {test} from 'node:test';
import assert from 'node:assert/strict';
import {X509Certificate} from 'node:crypto';
import {postgresConnectionOptions} from '../src/postgres-tls.js';
test('Supabase connections require the provider CA and verified TLS even if URL asks to disable verification',()=>{
 const value='postgresql://postgres.project:synthetic%21password@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?sslmode=disable&pgbouncer=true';
 const options=postgresConnectionOptions(value),url=new URL(options.connectionString);
 assert.equal(options.ssl.rejectUnauthorized,true);assert.equal(new X509Certificate(options.ssl.ca).ca,true);assert.match(new X509Certificate(options.ssl.ca).subject,/Supabase Root 2021 CA/);
 assert.equal(new X509Certificate(options.ssl.ca).fingerprint256,'80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA');
 assert.equal(url.searchParams.has('sslmode'),false);assert.equal(url.searchParams.get('pgbouncer'),'true');assert.equal(url.password,'synthetic%21password');assert.equal(url.username,'postgres.project');
});
test('direct Supabase uses verified TLS while other providers retain their configured connection behavior',()=>{
 assert.equal(postgresConnectionOptions('postgresql://postgres:p@db.project.supabase.co:5432/postgres').ssl.rejectUnauthorized,true);
 for(const connectionString of ['postgresql://u:p@localhost/db','postgresql://u:p@pooler.supabase.com.attacker.test/db?sslmode=require'])assert.deepEqual(postgresConnectionOptions(connectionString),{connectionString});
});
