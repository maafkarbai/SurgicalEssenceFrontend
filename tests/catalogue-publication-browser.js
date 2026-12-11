import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';

const external=process.env.CATALOGUE_TEST_URL;
const dir=external?null:mkdtempSync(join(tmpdir(),'se-catalogue-browser-'));
const instance=external?null:createApp({dataDir:dir,siteUrl:'http://127.0.0.1:3116'});
const server=instance?.app.listen(3116,'127.0.0.1');
const base=external||'http://127.0.0.1:3116';
const out=external?'test-results/catalogue-publication-live':'test-results/catalogue-publication-local';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
const errors=[],report={base,responsive:[],accessibility:[],errors};
try{
 const context=await browser.newContext();const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,375,768,1440]){
  await page.setViewportSize({width,height:900});
  const response=await page.goto(base+'/catalog');assert.equal(response.status(),200);
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Overflow at '+width);
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('a[href="/documents/surgical-essence-full-surgical-instruments-2026.pdf"]').count(),1);
  assert.equal(await page.locator('a[href^="/documents/surgical-essence-full-surgical-instruments-2026.pdf#page="]').count(),15);
  report.responsive.push({width,status:'passed'});
  if([375,1440].includes(width)){
   const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
   report.accessibility.push({width,violations:axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
   assert.equal(axe.violations.length,0,JSON.stringify(report.accessibility));
   await page.screenshot({path:out+`/catalog-${width}.png`,fullPage:true});
   await page.goto(base+'/contact');await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Contact overflow at '+width);
   for(const number of ['923094751176','923036029756']){
    assert.ok(await page.locator(`a[href="tel:+${number}"]`).count());
    assert.ok(await page.locator(`a[href="https://wa.me/${number}"]`).count());
   }
   const contactsAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
   report.accessibility.push({width,path:'/contact',violations:contactsAxe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
   assert.equal(contactsAxe.violations.length,0,JSON.stringify(report.accessibility));
   await page.screenshot({path:out+`/contact-${width}.png`,fullPage:true});
  }
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});
 const p=await nojs.newPage();await p.goto(base+'/catalog');
 assert.equal(await p.getByRole('link',{name:'Open full surgical instruments catalogue'}).count(),1);
 report.noJavaScript='passed';await nojs.close();assert.deepEqual(errors,[]);
 console.log(JSON.stringify(report,null,2));
}finally{
 writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await browser.close();
 if(server)await new Promise(resolve=>server.close(resolve));if(instance){instance.db.close();rmSync(dir,{recursive:true,force:true});}
}
