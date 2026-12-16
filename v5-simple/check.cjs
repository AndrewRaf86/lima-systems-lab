// Browser checks for Version 05. Run against a local static build:
//   npm run build && python3 -m http.server 8185 --directory dist
//   BASE=http://127.0.0.1:8185 node v5-simple/check.cjs   (needs Playwright and axe-core available)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:8185';
const shots = process.env.SHOTS; // optional folder for screenshots
const pairs = [['/', '/en/'], ['/servicios/', '/en/services/'], ['/proyectos/', '/en/work/'], ['/nosotros/', '/en/about/'],
  ['/herramientas/', '/en/tools/'], ['/dental/', '/en/dental/'], ['/dental/demo/', '/en/dental/demo/']];
// Service-intent pages come from the shared copy so the check follows any slug change.
const seoEs = require('../content/es.json').v5Simple.seo.pages;
const seoEn = require('../content/en.json').v5Simple.seo.pages;
for (const id of Object.keys(seoEs)) pairs.push(['/' + seoEs[id].slug, '/' + seoEn[id].slug]);
const widths = [320, 390, 768, 1024, 1440];
const WA = 'https://wa.me/51964312984';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  let count = 0;
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    const problems = [];
    p.on('console', (m) => m.type() === 'error' && problems.push('console: ' + m.text()));
    p.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
    p.on('requestfailed', (r) => problems.push('request failed: ' + r.url()));
    p.on('response', (r) => r.status() >= 400 && problems.push(r.status() + ' ' + r.url()));
    p.on('request', (r) => { if (!r.url().startsWith(base)) problems.push('external request: ' + r.url()); });
    for (const [es, en] of pairs) {
      for (const [path, other] of [[es, en], [en, es]]) {
        await p.goto(base + path, { waitUntil: 'networkidle' });
        await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')));
        await p.waitForTimeout(150);
        const tag = `${w}px ${path}`;
        const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(o <= 0, `${tag} horizontal overflow ${o}px`);
        const broken = await p.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
        assert.deepEqual(broken, [], `${tag} broken images`);
        assert.equal(await p.locator('h1').count(), 1, `${tag} h1 count`);
        const lang = await p.evaluate(() => document.documentElement.lang);
        assert.equal(lang, path.startsWith('/en/') ? 'en' : 'es-PE', `${tag} html lang`);
        // equivalent language link
        const sw = await p.locator('a[lang]:not([aria-current])').first().getAttribute('href');
        assert.equal(sw, other, `${tag} language switch should go to ${other}`);
        // contacts
        for (const h of await p.locator('a[href^="https://wa.me"]').evaluateAll((a) => a.map((x) => x.href))) {
          assert.ok(h.startsWith(WA + '?text='), `${tag} bad WhatsApp link ${h}`);
          assert.ok(decodeURIComponent(h.split('text=')[1]).length > 15, `${tag} empty WhatsApp text`);
        }
        const isDemo = path.includes('/dental/demo/');
        if (isDemo) assert.equal(await p.locator('a[href^="https://wa.me"], a[href^="tel:"], a[href^="mailto:"]').count(), 0, `${tag} demo must be contactless`);
        else {
          for (const h of await p.locator('a[href^="mailto:"]').evaluateAll((a) => a.map((x) => x.href))) assert.equal(h, 'mailto:hello@limasystems.digital');
          for (const h of await p.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.href))) assert.equal(h, 'tel:+51964312984');
        }
        // mobile menu
        const toggle = p.locator('#toggle');
        if (await toggle.isVisible()) {
          await toggle.click();
          assert.equal(await toggle.getAttribute('aria-expanded'), 'true', `${tag} menu should open`);
          assert.ok(await p.locator('#vs-nav a').first().isVisible(), `${tag} menu links visible`);
          await p.keyboard.press('Escape');
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false', `${tag} menu should close`);
        }
        if (w === 390 || w === 1440) {
          await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
          const v = await p.evaluate(async () => (await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => [x.id, x.impact, x.nodes[0].target.join(' ')]));
          assert.deepEqual(v, [], `${tag} axe violations`);
        }
        if (shots && (w === 390 || w === 1440 || w === 768)) {
          const n = (path === '/' ? 'home' : path.replace(/\//g, '_').replace(/^_|_$/g, '')) + '-' + w;
          await p.screenshot({ path: `${shots}/${n}.png`, fullPage: true });
        }
        count++;
      }
    }
    // assessment: every goal x audience produces a recommendation and a WhatsApp message
    for (const path of ['/herramientas/', '/en/tools/']) {
      await p.goto(base + path, { waitUntil: 'networkidle' });
      const goals = await p.locator('#vs-goal option').evaluateAll((o) => o.map((x) => x.value));
      const auds = await p.locator('#vs-aud option').evaluateAll((o) => o.map((x) => x.value));
      const seen = new Set();
      for (const g of goals) for (const a of auds) {
        await p.selectOption('#vs-goal', g); await p.selectOption('#vs-aud', a);
        const title = (await p.locator('.result h2').textContent()).trim();
        const href = await p.locator('[data-send]').getAttribute('href');
        assert.ok(title.length > 5 && href.startsWith(WA + '?text='), `${path} ${g}/${a}`);
        const msg = decodeURIComponent(href.split('text=')[1]);
        assert.ok(!/\{goal\}|\{audience\}|undefined/.test(msg), `${path} message placeholder ${msg}`);
        seen.add(title);
      }
      assert.equal(seen.size, goals.length, `${path} one recommendation per goal`);
      assert.ok((await p.locator('.vs-small').first().textContent()).match(/predefin|predefined/i), `${path} must say it is not live AI`);
    }
    assert.deepEqual([...new Set(problems)], [], `${w}px problems`);
    console.log(w, 'passed');
    await ctx.close();
  }
  await browser.close();
  console.log('page checks:', count);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
