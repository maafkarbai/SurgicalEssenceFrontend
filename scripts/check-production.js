import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import ejs from 'ejs';
import {createApp} from '../src/app.js';
import {parseBuyerRequirementsCsv} from '../src/buyer-requirements.js';

// Tailwind CSS is compiled separately with bun run build. This command validates production
// startup, all template syntax and real HTTP behavior without a cloud deployment.
const root=fileURLToPath(new URL('../',import.meta.url)),dataDir=mkdtempSync(join(tmpdir(),'se-production-check-')),siteUrl='https://production-check.surgicalessence.test';
Object.assign(process.env,{NODE_ENV:'production',VERCEL:'',SITE_URL:siteUrl,DATA_DIR:dataDir,TRUST_PROXY_HOPS:'1',SMTP_HOST:'',RFQ_NOTIFICATIONS_ENABLED:'false'});
const {app,db}=createApp({dataDir,siteUrl,rateLimit:100});let server;
const csv='reference,product_name,quantity,notes\r\n000123,Buyer instrument,12,"First line\nSecond line"\r\n';
try{
 const templates=readdirSync(join(root,'views'),{recursive:true}).filter(path=>path.endsWith('.ejs'));
 for(const filename of templates)ejs.compile(readFileSync(join(root,'views',filename),'utf8'),{filename:join(root,'views',filename)});
 server=await new Promise(resolve=>{const listener=app.listen(0,'127.0.0.1',()=>resolve(listener));});
 const origin='http://127.0.0.1:'+server.address().port,headers={'X-Forwarded-Proto':'https'};
 const paths=['/','/products','/products/003-004-00','/oem-private-label','/quality','/about','/contact','/catalog','/distributor','/request-quote','/request-quote/requirements','/privacy','/admin/login','/legal','/terms','/quotation-terms','/product-information','/cookies'];
 for(const path of paths){
  const response=await fetch(origin+path,{headers,redirect:'manual'});assert.equal(response.status,200,path);assert.ok(response.headers.get('strict-transport-security'),path);const body=await response.text();assert.match(body,/<h1[ >]/,path);
 }
 const form=await fetch(origin+'/request-quote/requirements',{headers}),html=await form.text(),csrf=html.match(/name="_csrf" value="([^"]+)"/)[1],cookie='se_csrf='+csrf,secured={...headers,Cookie:cookie,Origin:siteUrl};
 const upload=new FormData();upload.set('_csrf',csrf);upload.set('requirements',new Blob([csv],{type:'text/csv'}),'requirements.csv');
 const preview=await fetch(origin+'/request-quote/requirements/preview',{method:'POST',headers:secured,body:upload});assert.equal(preview.status,200);assert.match(await preview.text(),/Review your requirements/);assert.equal(db.prepare('SELECT count(*) AS n FROM rfqs').get().n,0);
 const rows=parseBuyerRequirementsCsv(Buffer.from(csv)).rows;
 const use=await fetch(origin+'/request-quote/requirements/use',{method:'POST',headers:secured,body:new URLSearchParams({_csrf:csrf,bulkRequirements:JSON.stringify(rows),confirmRequirements:'yes'})});assert.equal(use.status,200);assert.match(await use.text(),/action="\/request-quote\/requirements\/submit"/);
 const saved=await fetch(origin+'/request-quote/requirements/submit',{method:'POST',headers:{...secured,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_csrf:csrf,bulkRequirements:rows,bulkConfirmed:'yes',name:'Synthetic Production Check',company:'Test Supply',email:'production-check@example.test',country:'Germany',buyerType:'Distributor',products:'',items:[]})});assert.equal(saved.status,201);const accepted=await saved.json();assert.equal(accepted.ok,true);assert.deepEqual(JSON.parse(db.prepare('SELECT payload FROM rfqs WHERE id=?').get(accepted.reference).payload).bulkRequirements,rows);
 console.log(JSON.stringify({productionStartup:'passed',templatesCompiled:templates.length,publicAndAdminPages:paths.length,csvWorkflow:'passed',realDataChanged:false,emailSent:false,deploymentPerformed:false,note:'Tailwind CSS is compiled with bun run build; Express/EJS remains server-rendered.'}));
}finally{
 if(server)await new Promise(resolve=>server.close(resolve));db.close();
 if(!resolve(dataDir).startsWith(resolve(tmpdir())+'/se-production-check-')&&!resolve(dataDir).startsWith(resolve(tmpdir())+'\\se-production-check-'))throw new Error('Unexpected temporary check directory.');
 rmSync(dataDir,{recursive:true,force:true});
}
