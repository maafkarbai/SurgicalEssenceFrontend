import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';
import {createLogger} from '../src/logger.js';

test('structured logs redact credentials, payloads and raw error messages',()=>{
 let output='';
 const log=createLogger({level:'info'},{write(chunk){output+=chunk;}});
 log.error({event:'test_failure',password:'secret-pass',email:'private@example.com',body:{message:'private-body'},req:{headers:{authorization:'Bearer secret-token'}},err:Object.assign(new Error('postgres://secret-url'),{code:'ECONNRESET'})});
 const entry=JSON.parse(output);
 assert.equal(entry.event,'test_failure');
 assert.equal(entry.level,50);
 assert.equal(entry.err.code,'ECONNRESET');
 assert.doesNotMatch(output,/secret-pass|private@example|private-body|secret-token|secret-url/);
});
test('request logs record timings and correlation IDs without URL queries or submitted data',async t=>{
 let output='';
 const logger=createLogger({level:'info'},{write(chunk){output+=chunk;}});
 const dir=mkdtempSync(join(tmpdir(),'se-logging-'));
 const {app,db}=createApp({dataDir:dir,siteUrl:'http://localhost:3000',logger});
 t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 await request(app).get('/products?q=private-search').set('Authorization','Bearer secret-token').set('Cookie','private-cookie');
 await request(app).post('/request-quote').send({email:'private@example.com',message:'private-message'});
 const entries=output.trim().split('\n').map(JSON.parse).filter(row=>row.event==='http_request');
 assert.equal(entries.length,2);
 assert.equal(entries[0].status,200);
 assert.equal(entries[1].status,403);
 assert.ok(entries.every(row=>typeof row.durationMs==='number'&&row.durationMs>=0));
 assert.ok(entries.every(row=>typeof row.requestId==='string'&&row.requestId.length>0));
 assert.notEqual(entries[0].requestId,entries[1].requestId);
 assert.doesNotMatch(output,/private-search|secret-token|private-cookie|private@example|private-message/);
});
test('log level suppresses request noise while retaining failures',()=>{
 let output='';
 const log=createLogger({level:'error'},{write(chunk){output+=chunk;}});
 log.info({event:'http_request'});
 log.error({event:'storage_failed'});
 assert.equal(JSON.parse(output).event,'storage_failed');
});
