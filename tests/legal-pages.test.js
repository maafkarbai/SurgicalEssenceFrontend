import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';

const paths=['/legal','/privacy','/terms','/quotation-terms','/product-information','/cookies'];
test('legal and privacy pages identify the owner-confirmed sole proprietor without inventing registration numbers',async t=>{
 const {app}=fixture(t);
 for(const path of ['/legal','/privacy']){
  const response=await request(app).get(path);assert.equal(response.status,200);assert.match(response.text,/Ahmed Bilal/);assert.match(response.text,/sole proprietorship/i);assert.match(response.text,/registered in Sialkot, Pakistan/);
  assert.doesNotMatch(response.text,/request the legal operator's identity/);
 }
 app.locals.business={...app.locals.business,legal:{owner:'Owner <script>alert(1)</script>',form:'Sole proprietorship',registrationCity:'Test <City>',registrationCountry:'Pakistan'}};
 const response=await request(app).get('/legal');assert.match(response.text,/Owner &lt;script&gt;/);assert.match(response.text,/Test &lt;City&gt;/);assert.doesNotMatch(response.text,/<script>alert\(1\)<\/script>/);
});
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'se-legal-')),result=createApp({dataDir:dir,siteUrl:'http://localhost:3000'});t.after(()=>{result.db.close();rmSync(dir,{recursive:true,force:true});});return result;}
test('legal pages are canonical public documents discoverable through the hub, footer and sitemap',async t=>{
 const {app,db}=fixture(t),hub=await request(app).get('/legal');
 for(const path of paths){
  const response=await request(app).get(path);assert.equal(response.status,200,path);
  assert.match(response.text,new RegExp('<link rel="canonical" href="http://localhost:3000'+path+'"'));
  assert.equal((response.text.match(/<h1[ >]/g)||[]).length,1,path);assert.match(response.text,/<time datetime="2026-12-02">/);
  assert.doesNotMatch(response.text,/\[YOUR|TODO|Lorem ipsum|fully compliant|all liability is excluded/i);
  if(path!=='/legal')assert.match(hub.text,new RegExp('href="'+path+'"'));
 }
 const home=await request(app).get('/');assert.match(home.text,/href="\/legal">Legal &amp; policies/);assert.match(home.text,/href="\/privacy">Privacy notice/);
 const sitemap=await request(app).get('/sitemap.xml');for(const path of paths)assert.ok(sitemap.text.includes('<loc>http://localhost:3000'+path+'</loc>'),path);
 assert.equal(db.prepare('SELECT count(*) n FROM rfqs').get().n,0);
});
test('privacy and storage describe current CSV, accounts and preferences without invented retention or consent',async t=>{
 const {app}=fixture(t),privacy=await request(app).get('/privacy'),cookies=await request(app).get('/cookies');
 assert.match(privacy.text,/raw CSV file is not retained/);assert.match(privacy.text,/until removed/);assert.match(privacy.text,/fixed retention period has not yet been adopted/);
 assert.match(privacy.text,/hosting.*database.*email/is);assert.match(privacy.text,/outside Pakistan/);assert.match(privacy.text,/withdraw/);assert.match(privacy.text,/complaint/);
 for(const name of ['se_csrf','se_buyer_session','se_buyer_form','se_newsletter_csrf','se_admin_login','se_admin_session','surgical-essence-quote-v1'])assert.ok(cookies.text.includes(name),name);
 assert.match(cookies.text,/seven days/);assert.match(cookies.text,/24 hours/);assert.match(cookies.text,/eight hours/);
 assert.ok(!privacy.headers['set-cookie']);assert.ok(!cookies.headers['set-cookie']);
 const rfq=await request(app).get('/request-quote');for(const path of ['/privacy','/quotation-terms'])assert.ok(rfq.text.includes('href="'+path+'"'));
 assert.doesNotMatch(rfq.text,/type="checkbox"[^>]*name="(?:privacy|terms|marketing)"[^>]*required/);
 const account=await request(app).get('/account/register');assert.match(account.text,/href="\/privacy"/);assert.match(account.text,/href="\/terms"/);
 const newsletter=await request(app).get('/newsletter');assert.match(newsletter.text,/href="\/privacy"/);
});
test('legal contact uses the shared escaped business profile and preserves mandatory rights',async t=>{
 const {app}=fixture(t);app.locals.business={...app.locals.business,name:'Updated <Business>',email:'legal@example.test',address:{street:'Unit 7',city:'Test City',region:'Punjab',country:'Pakistan',postalCode:'12345'}};
 const notice=await request(app).get('/legal');assert.match(notice.text,/Updated &lt;Business&gt;/);assert.match(notice.text,/Unit 7/);assert.match(notice.text,/legal@example.test/);assert.doesNotMatch(notice.text,/<Business>/);
 const terms=await request(app).get('/terms');assert.match(terms.text,/mandatory legal rights/);assert.match(terms.text,/does not itself create a supply contract/);
 const supply=await request(app).get('/quotation-terms');assert.match(supply.text,/Incoterms/);assert.match(supply.text,/defect/);assert.match(supply.text,/No payment is collected/);
 const product=await request(app).get('/product-information');assert.match(product.text,/registration or listing does not by itself mean approval/);assert.match(product.text,/sterile/);assert.match(product.text,/patient/);
});
