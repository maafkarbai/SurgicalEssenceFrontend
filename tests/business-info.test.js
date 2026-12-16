import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';
import {createLogger} from '../src/logger.js';

test('both published numbers have telephone and WhatsApp links across public contact surfaces',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'se-phone-contacts-'));
 const {app,db}=createApp({dataDir:dir,siteUrl:'https://surgicalessence.com'});
 t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 for(const path of ['/','/contact','/about','/request-quote','/legal','/catalog']){
  const response=await request(app).get(path);assert.equal(response.status,200,path);
  for(const number of ['923094751176','923036029756']){
   assert.ok(response.text.includes('href="tel:+'+number+'"'),path+' telephone '+number);
   assert.ok(response.text.includes('href="https://wa.me/'+number+'"'),path+' WhatsApp '+number);
  }
  assert.ok(response.text.includes('+92 309 475 1176'),path);
  assert.ok(response.text.includes('+92 303 602 9756'),path);
 }
});

// A contact correction must reach pages, structured data and failure paths together.
const corrected={name:'Surgical Essence',email:'procurement@example.com',phone:'+92 300 123 4567',phoneHref:'+923001234567',address:{street:'Suite 10',city:'Test City',region:'Test Region',country:'Pakistan',postalCode:'54321'}};
test('marketing pages and previews stay neutral while company and legal details remain accessible',async t=>{
 const {app}=setup(t);
 for(const path of ['/','/about','/contact','/products','/products/003-004-00','/products?category=surgical','/catalog','/distributor','/oem-private-label','/quality','/request-quote']){
  const response=await request(app).get(path);assert.equal(response.status,200,path);
  const head=response.text.split('</head>')[0];
  assert.doesNotMatch(head,/Sialkot|Pakistan|Punjab|Test City|Test Region/i,path+' metadata');
  assert.match(response.text,/href="\/contact#company-information"/,path+' company information link');
  if(path==='/contact'){
   const details=response.text.match(/<details class="company-information" id="company-information">[\s\S]*?<\/details>/)?.[0];
   assert.ok(details);assert.match(details,/<summary>Company Information<span aria-hidden="true">\+<\/span><\/summary>/);
   for(const prop of ['streetAddress','addressLocality','addressRegion','addressCountry','postalCode'])assert.ok(details.includes('itemprop="'+prop+'"'),prop);
   assert.match(details,/Suite 10/);assert.match(details,/Pakistan/);
   assert.doesNotMatch(response.text.replace(details,''),/Suite 10|Pakistan|Test City|Test Region/);
  }else assert.doesNotMatch(response.text,/Sialkot|Pakistan|Punjab|Test City|Test Region/i,path);
 }
});
function setup(t,options={}){
 const dir=mkdtempSync(join(tmpdir(),'se-business-'));
 const result=createApp({dataDir:dir,siteUrl:'http://localhost:3000',...options});
 result.app.locals.business=corrected;
 t.after(()=>{result.db.close();rmSync(dir,{recursive:true,force:true});});
 return result;
}
test('one contact correction reaches public contact links, location and Organization data',async t=>{
 const {app}=setup(t);
 for(const path of ['/','/products','/products/003-004-00','/oem-private-label','/quality','/about','/request-quote','/quote-list','/privacy','/missing']){
  const r=await request(app).get(path);
  assert.equal(r.status,path==='/missing'?404:200,path);
  const contactMarkup=r.text.replace(/<svg\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg>/g,'');
  assert.match(r.text,/href="mailto:procurement@example.com"/,path);
  assert.match(contactMarkup,/itemprop="email" href="mailto:procurement@example.com">procurement@example.com/,path);
  assert.match(contactMarkup,/href="tel:\+923001234567">\+92 300 123 4567/,path);
  if(path==='/privacy')assert.match(r.text,/Suite 10, Test City, Test Region, Pakistan 54321/,path);
  else assert.doesNotMatch(r.text,/Suite 10|Test City|Test Region|54321/,path);
  assert.doesNotMatch(r.text,/info@surgicalessence\.com|923036029756|Industrial Estate|51310|Sialkot/,path);
 }
 const contact=await request(app).get('/contact');
 for(const value of ['Suite 10','Test City','Test Region','Pakistan','54321'])assert.ok(contact.text.includes(value),value);
 assert.match(contact.text,/itemprop="address" itemscope itemtype="https:\/\/schema.org\/PostalAddress"/);
});
test('rate-limit and RFQ storage failures use the same corrected contact',async t=>{
 const {app,db}=setup(t,{rateLimit:1});
 const agent=request.agent(app);
 const form=await agent.get('/request-quote');
 const csrf=form.text.match(/name="_csrf" value="([^"]+)"/)[1];
 db.limit=async()=>{throw new Error('synthetic storage outage');};
 const failed=await agent.post('/request-quote').set('Accept','application/json').send({_csrf:csrf});
 assert.equal(failed.status,503);
 assert.match(failed.body.message,/email procurement@example.com/);
 const limited=await agent.post('/request-quote').send({});
 assert.equal(limited.status,429);
 assert.match(limited.text,/email procurement@example.com/);
});
test('catalogue startup failure keeps the central contact available and escapes it',async t=>{
 const {app,cms}=setup(t);
 app.locals.business={...corrected,email:'support@example.com<script>alert(1)</script>'};
 cms.ready=async()=>{throw new Error('synthetic catalogue outage');};
 const failed=await request(app).get('/products');
 assert.equal(failed.status,503);
 assert.match(failed.text,/support@example.com&lt;script&gt;/);
 assert.doesNotMatch(failed.text,/<script>/);
});

test('catalogue startup failures log a diagnostic code without connection secrets',async t=>{
 const records=[];
 const logger=createLogger({level:'info'},{write(value){records.push(String(value));}});
 const {app,cms}=setup(t,{logger});
  cms.ready=async()=>{throw Object.assign(new Error('private database connection details'),{code:'42P01'});};
  assert.equal((await request(app).get('/products')).status,503);
  assert.ok(records.some(record=>JSON.parse(record).event==='catalogue_startup_failed'&&JSON.parse(record).code==='42P01'));
  assert.doesNotMatch(records.join(' '),/private database connection details/);
});
