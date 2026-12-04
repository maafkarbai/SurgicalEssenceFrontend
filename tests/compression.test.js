import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';

function setup(t,compressionEnabled){
 const dir=mkdtempSync(join(tmpdir(),'se-compression-'));
 const result=createApp({dataDir:dir,siteUrl:'http://localhost:3000',compressionEnabled});
 t.after(()=>{result.db.close();rmSync(dir,{recursive:true,force:true});});
 return result.app;
}
test('Node hosting compresses public HTML when gzip is accepted',async t=>{
 const response=await request(setup(t)).get('/products').set('Accept-Encoding','gzip');
 assert.equal(response.status,200);
 assert.equal(response.headers['content-encoding'],'gzip');
 assert.match(response.headers.vary,/Accept-Encoding/i);
 assert.match(response.text,/<h1/);
});
test('compression can be disabled when the hosting platform handles it',async t=>{
 const response=await request(setup(t,false)).get('/products').set('Accept-Encoding','gzip');
 assert.equal(response.status,200);
 assert.equal(response.headers['content-encoding'],undefined);
});
test('Vercel leaves compression to the platform by default',async t=>{
 const previous=process.env.VERCEL,previousOverride=process.env.COMPRESSION_ENABLED;
 let app;
 try{
  process.env.VERCEL='1';delete process.env.COMPRESSION_ENABLED;
  app=setup(t);
 }finally{
  if(previous===undefined)delete process.env.VERCEL;else process.env.VERCEL=previous;
  if(previousOverride===undefined)delete process.env.COMPRESSION_ENABLED;else process.env.COMPRESSION_ENABLED=previousOverride;
 }
 const response=await request(app).get('/products').set('Accept-Encoding','gzip');
 assert.equal(response.status,200);
 assert.equal(response.headers['content-encoding'],undefined);
});
test('identity clients and private forms keep uncompressed responses',async t=>{
 const app=setup(t,true);
 for(const [path,encoding] of [['/products','identity'],['/request-quote','gzip'],['/admin/login','gzip'],['/account/login','gzip']]){
  const response=await request(app).get(path).set('Accept-Encoding',encoding);
  assert.equal(response.headers['content-encoding'],undefined,path);
 }
});
