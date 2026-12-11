import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createApp} from '../src/app.js';

const path='/documents/surgical-essence-full-surgical-instruments-2026.pdf';
const sha='e2c4c082bbc1f5000a5b2b272ce00b388243ddd01a42c636cef6ce60aa444250';
const dir=mkdtempSync(join(tmpdir(),'se-catalogue-publication-'));
const {app,db}=createApp({dataDir:dir,siteUrl:'https://surgicalessence.com'});
after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});

test('published catalogue is the exact searchable edition and supports direct PDF and range requests',async()=>{
 const pdf=await request(app).get(path);
 assert.equal(pdf.status,200);
 assert.match(pdf.headers['content-type'],/^application\/pdf\b/);
 assert.doesNotMatch(pdf.headers['x-robots-tag']||'',/noindex|none/);
 assert.equal(createHash('sha256').update(pdf.body).digest('hex'),sha);
 const range=await request(app).get(path).set('Range','bytes=0-4');
 assert.equal(range.status,206);assert.equal(range.body.toString(),'%PDF-');
});

test('catalogue landing page exposes the full edition and preserves original technical source links',async()=>{
 const page=await request(app).get('/catalog');
 assert.equal(page.status,200);assert.doesNotMatch(page.headers['x-robots-tag']||'',/noindex|none/);
 assert.match(page.text,new RegExp('href="'+path+'"'));
 assert.ok(page.text.includes('src="https://drive.google.com/file/d/1yqmG7qLUkVtrU6sd884BhUK1l5hBpw1F/preview"'));
 assert.ok(page.headers['content-security-policy'].includes("frame-src 'self' https://drive.google.com"));
 assert.ok(page.headers['content-security-policy'].includes("script-src 'self';"));
 assert.match(page.text,/607 pages/);assert.match(page.text,/3,407/);assert.match(page.text,/11 December 2026/);assert.match(page.text,/<time datetime="2026-12-11">/);
 assert.match(page.text,/rel="canonical" href="https:\/\/surgicalessence.com\/catalog"/);
 for(const original of ['surgical.pdf','dental.pdf','Ophthalmic.pdf','beauty.pdf','singleuse.pdf'])assert.ok(page.text.includes('href="/documents/'+original+'"'),original);
 const product=await request(app).get('/products/003-004-00');
 assert.ok(product.text.includes('/documents/surgical.pdf#page=5'));
});

test('sitemap exposes only the new full edition with its real edition date and robots permits it',async()=>{
 const sitemap=await request(app).get('/sitemap.xml');
 assert.equal(sitemap.status,200);
 assert.ok(sitemap.text.includes('<loc>https://surgicalessence.com'+path+'</loc><lastmod>2026-12-11T00:00:00.000Z</lastmod>'));
 assert.equal(sitemap.text.split(path).length-1,1);
 assert.doesNotMatch(sitemap.text,/\/documents\/surgical\.pdf|Sample|editable\.zip/);
 const robots=await request(app).get('/robots.txt');
 assert.match(robots.text,/Allow: \//);assert.doesNotMatch(robots.text,/Disallow: \/documents/);
});

test('preview catalogue and PDF retain noindex protection',async()=>{
 const previewDir=mkdtempSync(join(tmpdir(),'se-catalogue-preview-'));const prior=process.env.VERCEL_ENV;
 let preview;
 try{process.env.VERCEL_ENV='preview';preview=createApp({dataDir:previewDir,siteUrl:'https://preview.example.com'});}
 finally{if(prior===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=prior;}
 try{for(const url of ['/catalog',path])assert.match((await request(preview.app).get(url)).headers['x-robots-tag'],/noindex/);}
 finally{preview.db.close();rmSync(previewDir,{recursive:true,force:true});}
});
