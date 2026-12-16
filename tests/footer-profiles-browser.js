import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';

const external=process.env.FOOTER_TEST_URL;
const dir=external?null:mkdtempSync(join(tmpdir(),'se-footer-profiles-'));
const instance=external?null:createApp({dataDir:dir,siteUrl:'http://127.0.0.1:3124'});
const server=instance?.app.listen(3124,'127.0.0.1');
const base=external||'http://127.0.0.1:3124';
const out='test-results/footer-profiles/'+(external?'live':'local');mkdirSync(out,{recursive:true});
const list=readFileSync('test-results/footer-profiles/fanboy_social_general_hide.txt','utf8');
assert.ok(list.split(/\r?\n/).includes('##.footer-social'),'Real filter list reproduces the original collision');
const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
const report={base,filterSource:'https://raw.githubusercontent.com/easylist/easylist/master/fanboy-addon/fanboy_social_general_hide.txt',filterSha256:createHash('sha256').update(list).digest('hex'),checks:[],accessibility:[],errors:[],thirdPartyRequests:[]};
try{
 const probe=await browser.newPage();
 const rules=list.split(/\r?\n/).filter(line=>line.startsWith('##')).map(line=>line.slice(2));
 const supported=await probe.evaluate(rules=>rules.filter(rule=>CSS.supports('selector('+rule+')')),rules);
 await probe.close();report.genericRules=rules.length;report.supportedRules=supported.length;
 const filterCss=supported.map(rule=>rule+'{display:none!important}').join('\n');
 for(const filtered of [false,true]){
  const context=await browser.newContext();
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base){report.thirdPartyRequests.push(url.href);return route.abort();}
   if(filtered&&url.pathname==='/styles.css'){
    const response=await route.fetch();return route.fulfill({response,body:(await response.text())+'\n'+filterCss});
   }
   return route.continue();
  });
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  for(const width of [320,375,768,1440]){
   await page.setViewportSize({width,height:900});
   for(const path of ['/','/contact','/about']){
    const response=await page.goto(base+path);assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const group=page.getByRole('navigation',{name:'Company profiles',exact:true});
    assert.ok(await group.isVisible());
    for(const [name,url] of [['LinkedIn','https://www.linkedin.com/company/surgicalessence'],['Instagram','https://www.instagram.com/surgical_essence__/']]){
     const link=group.getByRole('link',{name:'Surgical Essence on '+name+' (opens in a new tab)',exact:true});
     assert.ok(await link.isVisible());assert.equal(await link.getAttribute('href'),url);
     assert.equal((await link.innerText()).trim(),name);assert.ok(await link.locator('svg').isVisible());
     const box=await link.boundingBox();assert.ok(box.width>=44&&box.height>=44);
     await link.focus();assert.ok(await link.evaluate(el=>el===document.activeElement));
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(filtered){
     await page.evaluate(()=>{const el=document.createElement('div');el.className='footer-social';el.id='filter-control';el.textContent='Original widget';document.body.append(el);});
     assert.equal(await page.locator('#filter-control').isVisible(),false,'Original wrapper is hidden by the same active filter rules');
     await page.locator('#filter-control').evaluate(el=>el.remove());
    }
    if(filtered&&path==='/contact'&&[375,1440].includes(width)){
     const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
     assert.deepEqual(axe.violations,[]);report.accessibility.push({width,violations:[]});
     await page.locator('footer').screenshot({path:out+'/footer-filtered-'+width+'.png'});
    }
    report.checks.push({filtered,width,path,passed:true});
   }
  }
  await context.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const page=await nojs.newPage();
 await page.goto(base+'/contact');assert.ok(await page.getByRole('navigation',{name:'Company profiles',exact:true}).isVisible());await nojs.close();
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.thirdPartyRequests,[]);report.noJavaScript=true;report.passed=true;
 console.log(JSON.stringify({passed:true,checks:report.checks.length,supportedRules:report.supportedRules,accessibility:report.accessibility,errors:report.errors,noJavaScript:true}));
}finally{
 writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await browser.close();
 if(server)await new Promise(resolve=>server.close(resolve));if(instance){instance.db.close();rmSync(dir,{recursive:true,force:true});}
}
