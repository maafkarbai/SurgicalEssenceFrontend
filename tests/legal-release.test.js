import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';
const paths=['/legal','/privacy','/terms','/quotation-terms','/product-information','/cookies'];
test('production legal pages identify proprietor and contact, preserve public routes and appear in sitemap',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'se-legal-release-')),{app,db}=createApp({dataDir:dir,siteUrl:'http://localhost:3000'});t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 for(const path of paths){const r=await request(app).get(path);assert.equal(r.status,200,path);assert.equal((r.text.match(/<h1[ >]/g)||[]).length,1);assert.match(r.text,new RegExp('rel="canonical" href="http://localhost:3000'+path+'"'));assert.match(r.text,/href="tel:\+923036029756"/);}
 const legal=await request(app).get('/legal');assert.match(legal.text,/Ahmed Bilal/);assert.match(legal.text,/sole proprietorship/);assert.match(legal.text,/registered in Sialkot, Pakistan/);
 const sitemap=await request(app).get('/sitemap.xml');for(const path of paths)assert.ok(sitemap.text.includes('<loc>http://localhost:3000'+path+'</loc>'));
 assert.match((await request(app).get('/')).text,/href="\/legal"/);assert.match((await request(app).get('/request-quote')).text,/href="\/quotation-terms"/);
});
test('production policies describe deployed features without advertising unavailable account or CSV services',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'se-legal-release-')),{app,db}=createApp({dataDir:dir,siteUrl:'http://localhost:3000'});t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 const privacy=await request(app).get('/privacy');assert.match(privacy.text,/Ahmed Bilal/);assert.match(privacy.text,/fixed retention period has not yet been adopted/);assert.doesNotMatch(privacy.text,/Optional buyer account|raw CSV|password hash|se_newsletter/);
 const cookies=await request(app).get('/cookies');assert.match(cookies.text,/se_csrf/);assert.match(cookies.text,/surgical-essence-quote-v1/);assert.doesNotMatch(cookies.text,/se_buyer|se_admin|se_newsletter|href="\/account/);
 assert.doesNotMatch((await request(app).get('/legal')).text,/accounts|sign-in/);
 for(const path of paths){const r=await request(app).get(path);assert.doesNotMatch(r.text,/href="\/(?:account|newsletter|distributor|contact|catalog)(?:["/?])/);}
});
