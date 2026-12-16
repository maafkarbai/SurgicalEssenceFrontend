import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.RELEASE_TEST_URL || 'https://surgicalessence.com';
const mode = process.argv[2] || 'after';
const root = 'test-results/bun-tailwind-release';
const out = join(root, mode);
mkdirSync(out, { recursive: true });
const hash = body => createHash('sha256').update(body).digest('hex');
const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || 'msedge' });
const report = { base, mode, pages: [], visuals: [], accessibility: [], errors: [], http: {}, journeys: [] };
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/products', '/products/003-004-00', '/about', '/contact', '/request-quote', '/admin/login']) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200, path);
      await page.locator('img').evaluateAll(nodes => nodes.forEach(node => { node.loading = 'eager'; }));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${path} ${width}`);
      const name = (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '-' + width + '.png';
      await page.screenshot({ path: join(out, name), fullPage: true, animations: 'disabled' });
      const metrics = await page.locator('body').evaluate(el => {
        const style = getComputedStyle(el);
        return { font: style.font, color: style.color, background: style.backgroundColor, width: el.scrollWidth, height: el.scrollHeight };
      });
      report.pages.push({ path, width, status: response.status(), metrics });
      if (['after', 'candidate'].includes(mode)) {
        const before = await sharp(join(root, 'before', name)).raw().toBuffer({ resolveWithObject: true });
        const after = await sharp(join(out, name)).raw().toBuffer({ resolveWithObject: true });
        const sameSize = before.info.width === after.info.width && before.info.height === after.info.height;
        let changedPixels = 0, rawChangedPixels = 0;
        if (sameSize) for (let i = 0; i < before.data.length; i += before.info.channels) {
          let delta = 0;
          for (let channel = 0; channel < before.info.channels; channel++) delta = Math.max(delta, Math.abs(before.data[i + channel] - after.data[i + channel]));
          if (delta > 0) rawChangedPixels++;
          // Allow four 8-bit colour levels for image antialiasing; retain exact raw counts.
          if (delta > 4) changedPixels++;
        }
        report.visuals.push({ path, width, sameSize, rawChangedPixels, changedPixels, channelTolerance: 4, totalPixels: before.info.width * before.info.height });
        assert.ok(sameSize, `${path} ${width}: page dimensions changed`);

        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        report.accessibility.push({ path, width, violations: axe.violations.map(v => v.id) });
        assert.deepEqual(axe.violations, [], `${path} ${width}`);
      }
    }
    console.log(`Captured ${mode} live appearance at ${width}px`);
  }
  for (const path of ['/robots.txt', '/sitemap.xml', '/icons/se-icons.svg', '/styles.css', '/admin.css', '/fonts/inter-latin.woff2']) {
    const response = await context.request.get(base + path);
    assert.equal(response.status(), 200, path);
    const body = await response.body();
    report.http[path] = { status: response.status(), length: body.length, sha256: hash(body) };
    if (['/robots.txt', '/sitemap.xml'].includes(path)) writeFileSync(join(out, path.slice(1)), body);
    if (mode === 'after' && ['/styles.css', '/admin.css'].includes(path)) assert.match(body.toString(), /tailwindcss v4\.3\.5/);
  }
  await page.goto(base + '/catalog');
  const frame = await page.locator('.catalogue-pdf').getAttribute('src');
  const pdfPath = await page.locator('a[href$=".pdf"]').first().getAttribute('href');
  const pdf = await context.request.get(new URL(pdfPath, base).href, { headers: { Range: 'bytes=0-1023' } });
  assert.equal(pdf.status(), 206);
  report.catalogue = { frame, pdfPath, status: pdf.status(), contentRange: pdf.headers()['content-range'], prefixSha256: hash(await pdf.body()) };
  if (['after', 'candidate'].includes(mode)) {
    const previous = JSON.parse(readFileSync(join(root, 'before/report.json'), 'utf8'));
    assert.deepEqual(report.catalogue, previous.catalogue, 'catalogue viewer and PDF preserved');
    for (const path of ['/robots.txt', '/sitemap.xml', '/icons/se-icons.svg', '/fonts/inter-latin.woff2']) assert.deepEqual(report.http[path], previous.http[path], path);
    for (const item of report.pages) assert.deepEqual(item.metrics, previous.pages.find(p => p.path === item.path && p.width === item.width).metrics, `${item.path} ${item.width}: typography/geometry`);
    await page.setViewportSize({ width: 375, height: 850 });
    await page.goto(base);
    await page.getByRole('button', { name: 'Menu' }).click();
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'false');
    await page.goto(base + '/products/003-004-00');
    await page.locator('[data-add]').first().click();
    await page.goto(base + '/quote-list');
    assert.ok(await page.locator('.quote-row').count());
    report.journeys.push('Mobile navigation and browser-local product selection/quotation list; no live submission');
  }
  assert.deepEqual(report.visuals.filter(item => item.changedPixels / item.totalPixels >= 0.001), [], 'Visual difference exceeds 0.1% after antialias tolerance; inspect screenshots');
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: report.passed, pages: report.pages.length, visuals: report.visuals, axeChecks: report.accessibility.length }));
