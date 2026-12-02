import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';
import {validateRfq} from '../src/rfq.js';
import {parseBuyerRequirementsCsv} from '../src/buyer-requirements.js';

const root='/request-quote/requirements';
const csv='reference,product_name,quantity,notes\r\n003-004-00,Handle,25,"Confirm dimensions"\r\nCUSTOM-001,Buyer custom requirement,,"Line one\nLine two"\r\n';
const rows=[{reference:'003-004-00',name:'Handle',quantity:25,notes:'Confirm dimensions'},{reference:'CUSTOM-001',name:'Buyer custom requirement',quantity:null,notes:'Line one\nLine two'}];
const buyer={name:'CSV Buyer',company:'Supply Business',email:'buyer@example.com',country:'Germany',buyerType:'Distributor',products:'',items:[],website:''};
test('maximum valid CSV and multibyte enquiry details survive JSON and form transport',async t=>{
 const {agent}=fixture(t),csrf=await start(agent);
 const content='reference,product_name,quantity,notes\r\n'+Array.from({length:100},(_,i)=>`R${i},,1,"${'""'.repeat(280)}"\r\n`).join('');
 const parsed=parseBuyerRequirementsCsv(Buffer.from(content));assert.deepEqual(parsed.errors,[]);
 const payload={...buyer,_csrf:csrf,bulkRequirements:JSON.stringify(parsed.rows),bulkConfirmed:'yes',products:'漢'.repeat(5000),quantities:'漢'.repeat(1000),oem:'漢'.repeat(3000),message:'漢'.repeat(8000),territory:'漢'.repeat(300),interests:'漢'.repeat(1000),purchasing:'漢'.repeat(1000)};
 assert.ok(validateRfq(payload).data);assert.ok(Buffer.byteLength(JSON.stringify(payload))>128*1024);
 const form=new URLSearchParams({...payload,items:'[]'}).toString();assert.ok(Buffer.byteLength(form)>256*1024);
 let response=await agent.post(root+'/submit').set('Accept','application/json').send(payload);assert.equal(response.status,201,response.text);
 response=await agent.post(root+'/submit').set('Accept','application/json').type('form').send(form);assert.equal(response.status,200,response.text);
 assert.equal((await agent.post(root+'/submit').send({...payload,message:'X'.repeat(270000)})).status,413);
 assert.equal((await agent.post(root+'/submit').type('form').send('message='+ 'X'.repeat(530000))).status,413);
});
function fixture(t,options={}){const dir=mkdtempSync(join(tmpdir(),'se-buyer-csv-')),result=createApp({dataDir:dir,siteUrl:'http://localhost:3000',rateLimit:100,...options});t.after(()=>{result.db.close();rmSync(dir,{recursive:true,force:true});});return {...result,agent:request.agent(result.app)};}
const token=page=>page.text.match(/name="_csrf" value="([^"]+)"/)[1];
async function start(agent){return token(await agent.get(root));}
function upload(agent,csrf,content=csv,name='requirements.csv'){return agent.post(root+'/preview').field('_csrf',csrf).attach('requirements',Buffer.from(content),{filename:name,contentType:'text/csv'});}
test('public CSV upload, template, preview and confirmation change no catalogue or enquiry records',async t=>{
 const {app,agent,db}=fixture(t);const csrf=await start(agent);
 const template=await request(app).get(root+'/template.csv');assert.equal(template.status,200);assert.match(template.headers['content-disposition'],/attachment/);assert.match(template.text,/reference,product_name,quantity,notes/);
 let response=await upload(agent,csrf);assert.equal(response.status,200,response.text);assert.match(response.text,/Review your requirements/);assert.match(response.text,/CUSTOM-001/);assert.match(response.text,/not verified catalogue/i);assert.match(response.headers['cache-control'],/no-store/);assert.match(response.headers['x-robots-tag'],/noindex/);
 response=await agent.post(root+'/use').type('form').send({_csrf:csrf,bulkRequirements:JSON.stringify(rows),confirmRequirements:'yes'});assert.equal(response.status,200,response.text);assert.match(response.text,/id="rfq-form" action="\/request-quote\/requirements\/submit"/);assert.match(response.text,/Confirm dimensions/);
 assert.equal(db.prepare('SELECT count(*) AS n FROM rfqs').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM se_cms_products').get().n,8);
 assert.doesNotMatch((await request(app).get('/sitemap.xml')).text,/requirements/);
});
test('CSV and final structured rows require CSRF, same origin and explicit confirmation',async t=>{
 const {agent,db}=fixture(t);const csrf=await start(agent);
 assert.equal((await upload(agent,'bad')).status,403);
 assert.equal((await upload(agent,csrf).set('Origin','https://foreign.example')).status,403);
 assert.equal((await agent.post(root+'/use').type('form').send({_csrf:csrf,bulkRequirements:JSON.stringify(rows)})).status,422);
 assert.equal((await agent.post(root+'/submit').set('Accept','application/json').send({...buyer,_csrf:csrf,bulkRequirements:rows})).status,422);
 assert.equal((await agent.post(root+'/submit').set('Accept','application/json').send({...buyer,_csrf:csrf,bulkRequirements:[{...rows[0],quantity:-1}],bulkConfirmed:'yes'})).status,422);
 assert.equal(db.prepare('SELECT count(*) AS n FROM rfqs').get().n,0);
});
test('confirmed requirements persist exactly, unknown references remain buyer data, duplicates stay idempotent',async t=>{
 const {agent,db}=fixture(t);const csrf=await start(agent);const payload={...buyer,_csrf:csrf,bulkRequirements:rows,bulkConfirmed:'yes',requestId:'c113905e-5c2a-4fd7-8a03-10b90a556a5b'};
 const accepted=await agent.post(root+'/submit').set('Accept','application/json').send(payload);assert.equal(accepted.status,201,accepted.text);
 let stored=JSON.parse(db.prepare('SELECT payload FROM rfqs WHERE id=?').get(accepted.body.reference).payload);assert.deepEqual(stored.bulkRequirements,rows);assert.equal(stored.bulkConfirmed,undefined);assert.equal(stored.items.length,0);
 const repeat=await agent.post(root+'/submit').set('Accept','application/json').send(payload);assert.equal(repeat.status,200,repeat.text);assert.equal(repeat.body.reference,accepted.body.reference);
 const conflict=await agent.post(root+'/submit').set('Accept','application/json').send({...payload,bulkRequirements:[{...rows[0],quantity:26}]});assert.equal(conflict.status,409);assert.equal(db.prepare('SELECT count(*) AS n FROM rfqs').get().n,1);
});
test('upload failures are bounded and escaped; preview rate limits apply before parsing',async t=>{
 const {agent}=fixture(t,{requirementsRateLimit:20});const csrf=await start(agent);
 let response=await upload(agent,csrf,'reference,quantity\n003-004-00,0\n');assert.equal(response.status,422);assert.match(response.text,/quantity/i);
 response=await upload(agent,csrf,'reference,quantity\n"unterminated,25\n');assert.equal(response.status,422);
 response=await upload(agent,csrf,csv,'requirements.xlsx');assert.equal(response.status,422);
 response=await upload(agent,csrf,'a'.repeat(65537));assert.equal(response.status,413);
 response=await upload(agent,csrf,'reference,product_name,quantity,notes\nR1,<script>alert(1)</script>,1,=SUM(A1)\n');assert.equal(response.status,200);assert.doesNotMatch(response.text,/<script>alert\(1\)<\/script>/);assert.match(response.text,/&lt;script&gt;/);
 const limited=fixture(t,{requirementsRateLimit:1}),limitedCsrf=await start(limited.agent);assert.equal((await upload(limited.agent,limitedCsrf)).status,200);assert.equal((await upload(limited.agent,limitedCsrf)).status,429);
});
test('bulk submission has its own bounded parser without weakening ordinary RFQ body limits',async t=>{
 const {agent}=fixture(t);const csrf=await start(agent);const many=Array.from({length:80},(_,i)=>({reference:'CUSTOM-'+i,name:'Buyer requirement '+i,quantity:i+1,notes:'A'.repeat(400)}));
 assert.equal((await agent.post('/request-quote').set('Accept','application/json').send({...buyer,_csrf:csrf,message:'X'.repeat(40000)})).status,413);
 let response=await agent.post(root+'/submit').set('Accept','application/json').send({...buyer,_csrf:csrf,bulkRequirements:many,bulkConfirmed:'yes'});assert.equal(response.status,201,response.text);
 response=await agent.post(root+'/submit').set('Accept','application/json').send({...buyer,_csrf:csrf,bulkRequirements:Array.from({length:101},(_,i)=>({reference:'R'+i,name:'',quantity:1,notes:''})),bulkConfirmed:'yes'});assert.equal(response.status,422);
 response=await agent.post(root+'/submit').set('Accept','application/json').send({...buyer,_csrf:csrf,bulkRequirements:[],bulkConfirmed:'yes'});assert.equal(response.status,422);
});
