import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const base='https://surgicalessence.com',out='test-results/brand-neutrality-live';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'msedge'});
const report={origin:base,widths:[320,375,768,1024,1440],pages:[],accessibility:[],thirdPartyAccessibility:[],errors:[],journeys:[]};
try{
 const context=await browser.newContext(),page=await context.newPage();
 page.on('pageerror',error=>report.errors.push(error.message));
 const paths=['/','/about','/contact','/products','/products/003-004-00','/catalog','/distributor','/oem-private-label','/quality','/request-quote'];
 for(const width of report.widths){
  await page.setViewportSize({width,height:900});
  for(const path of paths){
   const response=await page.goto(base+path);assert.equal(response.status(),200,path);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('h1').count(),1,path);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+path);
   for(const selector of ['title','meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]']){
    const value=selector==='title'?await page.title():await page.locator(selector).getAttribute('content');
    assert.doesNotMatch(value,/Sialkot|Pakistan|Punjab|South Asia/i,path+' '+selector);
   }
   assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),base+path,path);
   assert.doesNotMatch(await page.locator('.utility').innerText(),/Sialkot|Pakistan|Punjab/i);
   assert.doesNotMatch(await page.locator('footer').innerText(),/Sialkot|Pakistan|Punjab/i);
   assert.ok(await page.locator('a[href="/contact#company-information"]').count());
   if(path==='/contact'){
    const details=page.locator('#company-information');
    assert.equal(await details.evaluate(node=>node.open),false);
    await details.locator('summary').focus();await page.keyboard.press('Enter');
    assert.ok(await details.getByText('Industrial Estate',{exact:true}).isVisible());
    assert.match(await details.innerText(),/registered in Sialkot, Pakistan/);
    assert.equal(await page.locator('[itemprop="addressCountry"]').innerText(),'Pakistan');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   }
   if([375,1440].includes(width)){
    const scan=new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']);
    if(path==='/catalog'){
     const full=await scan.analyze();
     report.thirdPartyAccessibility.push({width,path,violations:full.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,html:n.html}))}))});
     // Keep Google's independently controlled document viewer findings separate.
     scan.exclude('iframe[src^="https://drive.google.com/"]');
    }
    const axe=await scan.analyze();
    report.accessibility.push({width,path,violations:axe.violations.map(v=>v.id)});
    assert.deepEqual(axe.violations,[],width+' '+path);
    if(['/','/about','/contact','/request-quote'].includes(path))await page.screenshot({path:out+'/'+(path==='/'?'home':path.slice(1))+'-'+width+'.png',fullPage:true});
   }
   report.pages.push({width,path,status:response.status()});
  }
  console.log('Verified live layout at '+width+'px');
 }
 await page.setViewportSize({width:375,height:850});await page.goto(base);
 await page.getByRole('button',{name:'Menu'}).click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
 await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
 report.journeys.push('Mobile navigation opens and closes with Escape');
 await page.goto(base+'/products/003-004-00');await page.locator('[data-add]').first().click();
 await page.goto(base+'/quote-list');assert.ok(await page.locator('.quote-row').count());
 report.journeys.push('Product selection reaches browser-local quote list; no live enquiry submitted');
 for(const path of ['/legal','/privacy']){
  await page.goto(base+path);assert.match(await page.locator('main').innerText(),/registered in Sialkot, Pakistan/);
 }
 const nojs=await browser.newContext({javaScriptEnabled:false}),plain=await nojs.newPage();
 await plain.goto(base+'/contact');await plain.locator('#company-information summary').click();
 assert.ok(await plain.getByText('Industrial Estate',{exact:true}).isVisible());await nojs.close();
 report.journeys.push('Company information expands without JavaScript; legal and privacy identity retained');
 assert.deepEqual(report.errors,[]);
 report.passed=true;
}finally{
 writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await browser.close();
}
console.log(JSON.stringify({passed:report.passed,responsiveChecks:report.pages.length,axeChecks:report.accessibility.length,errors:report.errors,journeys:report.journeys}));
