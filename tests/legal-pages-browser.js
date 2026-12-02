import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';

// Browser plugin not available; use installed Edge/Playwright and synthetic data.
const dir=mkdtempSync(join(tmpdir(),'se-legal-browser-')),{app,db}=createApp({dataDir:dir,siteUrl:'http://localhost:3000'});
const server=await new Promise(resolve=>{const listener=app.listen(0,'127.0.0.1',()=>resolve(listener));});
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
const report={responsive:[],accessibility:[],consoleErrors:[],internalLinks:[],passed:false};
mkdirSync('test-results/legal-pages',{recursive:true});
try{
 const context=await browser.newContext({colorScheme:'dark'}),page=await context.newPage();
 page.on('pageerror',error=>report.consoleErrors.push(error.message));page.on('console',message=>{if(message.type()==='error')report.consoleErrors.push(message.text());});
 const paths=['/legal','/privacy','/terms','/quotation-terms','/product-information','/cookies'],links=new Set();
 for(const width of [320,375,1440]){
  await page.setViewportSize({width,height:900});
  for(const path of paths){
   const response=await page.goto(base+path);assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('h1').count(),1);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${path}`);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)','light theme under dark device preference');
   const wrappedFooterLinks=await page.locator('.footer-bottom a').evaluateAll(nodes=>nodes.filter(node=>{const range=document.createRange();range.selectNodeContents(node);return range.getClientRects().length>1;}).map(node=>node.textContent));
   assert.deepEqual(wrappedFooterLinks,[],`footer links remain readable without splitting labels at ${width}px`);
   report.responsive.push({width,path});
   for(const href of await page.locator('main a[href]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))))if(href.startsWith('/'))links.add(href);
   if(width!==320){const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();assert.deepEqual(axe.violations,[],`${width} ${path}`);report.accessibility.push({width,path,violations:0});}
   if(width===375||width===1440)await page.screenshot({path:`test-results/legal-pages/${path.slice(1)}-${width}.png`,fullPage:true});
  }
 }
 for(const path of links){const response=await context.request.get(base+path);assert.ok(response.status()<400,path);report.internalLinks.push(path);}
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:850}}),npage=await nojs.newPage();
 await npage.goto(base+'/');await npage.locator('footer').getByRole('link',{name:'Legal & policies'}).click();await npage.getByRole('heading',{name:'Business information and policies.'}).waitFor();
 await npage.locator('main').getByRole('link',{name:'Website terms',exact:true}).click();await npage.getByRole('heading',{name:'Using this website.'}).waitFor();await nojs.close();
 assert.equal(db.prepare('SELECT count(*) n FROM rfqs').get().n,0);assert.deepEqual(report.consoleErrors,[]);report.passed=true;
 console.log(JSON.stringify({passed:true,responsiveChecks:report.responsive.length,axeScans:report.accessibility.length,internalLinks:links.size,noJavaScriptNavigation:'passed',consoleErrors:0}));
}finally{writeFileSync('test-results/legal-pages/report.json',JSON.stringify(report,null,2));await browser.close();await new Promise(resolve=>server.close(resolve));db.close();rmSync(dir,{recursive:true,force:true});}
