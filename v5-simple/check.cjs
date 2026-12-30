// Browser checks for Version 05: every page in the sitemap plus the dental demo, in both languages.
//   npm run build && python3 -m http.server 8185 --directory dist
//   BASE=http://127.0.0.1:8185 node v5-simple/check.cjs   (needs Playwright and axe-core available)
// WIDTHS=390,1440 limits the run, so several widths can run side by side.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:8185';
const shots = process.env.SHOTS; // optional folder for screenshots
const widths = (process.env.WIDTHS || '320,390,768,1024,1100,1440').split(',').map(Number);
const WA = 'https://wa.me/51964312984';
(async () => {
  const xml = await (await fetch(base + '/sitemap.xml')).text();
  const pairs = [...xml.matchAll(/<url>.*?hreflang="es-PE" href="https:\/\/[^/]+([^"]*)".*?hreflang="en" href="https:\/\/[^/]+([^"]*)".*?<\/url>/g)].map((m) => [m[1], m[2]]);
  pairs.splice(pairs.length / 2); // each pair is listed once per language
  pairs.push(['/dental/demo/', '/en/dental/demo/']);
  const browser = await chromium.launch();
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
        await p.goto(base + path, { waitUntil: 'load' });
        await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')));
        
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
          assert.ok((await p.locator('#vs-nav > a:visible').count()) >= 3, `${tag} menu links visible`);
          const services = p.locator('#vs-nav details > summary');
          if (await services.count()) {
            if (!(await p.locator('#vs-nav details').getAttribute('open').then((o) => o !== null))) await services.click();
            assert.ok(await p.locator('#vs-nav details a').first().isVisible(), `${tag} services submenu opens`);
          }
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
    for (const path of ['/revision-gratuita/', '/en/free-review/']) {
      await p.goto(base + path, { waitUntil: 'load' });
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
      assert.ok((await p.locator('[data-assess] .vs-small').first().textContent()).match(/predefin|predefined/i), `${path} must say it is not live AI`);
    }
    // demos: run both, check the result states, contrast and overflow
    for (const path of ['/demostraciones/', '/en/demos/']) {
      await p.goto(base + path, { waitUntil: 'load' });
      for (const k of [0, 1, 2]) {
        await p.locator(`input[name="voice-sample"][value="${k}"]`).check({ force: true });
        await p.locator('[data-demo="voice"] [data-run]').click();
        assert.ok((await p.locator('[data-rows] tr').count()) >= 1, `${w} ${path} rows`);
        assert.ok(await p.locator('[data-copy]').isDisabled());
      }
      // a typed message with unclear details: a visible notice, marked rows and an acknowledgement-only draft
      const es = path === '/demostraciones/';
      await p.locator('[data-transcript]').fill(es ? 'Hola soy Luis, ya no necesito los 20 polos o 30, solo las gorras' : "This is Dave. I don't need two or three lifts anymore, just the ladder.");
      await p.locator('[data-demo="voice"] [data-run]').click();
      assert.ok(await p.locator('[data-alert]').isVisible());
      assert.equal(await p.locator('.vs-review').count(), await p.locator('[data-rows] tr').count());
      assert.doesNotMatch(await p.locator('[data-draft]').inputValue(), /Luis|Dave|20|two/);
      if (shots) await p.locator('[data-demo="voice"]').screenshot({ path: `${shots}/review${path.replace(/\//g, '_')}${w}.png` });
      await p.locator('input[name="voice-sample"][value="0"]').check({ force: true });
      await p.locator('[data-demo="voice"] [data-run]').click();
      assert.ok(await p.locator('[data-alert]').isHidden());
      await p.locator('[data-approve]').check();
      assert.ok(await p.locator('[data-demo="voice"] [data-copy]').isEnabled());
      for (const k of [1, 0]) {
        await p.locator(`input[name="docs-sample"][value="${k}"]`).check({ force: true });
        await p.locator('[data-demo="docs"] [data-run]').click();
        const n = await p.locator('.vs-finding').count();
        assert.ok(n >= 4 && (await p.locator('.vs-doc .is-diff').count()) >= 6, `${w} ${path} findings`);
        for (let i = 0; i < n; i++) await p.locator('.vs-finding').nth(i).locator('button')[i % 2 ? 'last' : 'first']().click();
        assert.ok(await p.locator('[data-summary]').isVisible());
        if (shots && k === 1) await p.locator('[data-demo="docs"]').screenshot({ path: `${shots}/unread${path.replace(/\//g, '_')}${w}.png` });
      }
      await p.locator('.vs-finding a').first().click();
      assert.match(await p.evaluate(() => document.activeElement.id), /^quote-/, 'source reference focuses the document line');
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(o <= 0, `${w} ${path} overflow after running ${o}`);
      await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const v = await p.evaluate(async () => (await axe.run()).violations.map((x) => [x.id, x.impact, x.nodes[0].target.join(' ')]));
      assert.deepEqual(v, [], `${w} ${path} axe after running`);
      const clipped = await p.locator('[data-demo] .vs-table-wrap').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => [e.getAttribute('aria-label'), e.scrollWidth, e.clientWidth]));
      assert.deepEqual(clipped, [], `${w} ${path} demo table columns out of view`);
      if (shots) await p.screenshot({ path: `${shots}/ran${path.replace(/\//g, '_')}${w}.png`, fullPage: true });
    }
    assert.deepEqual([...new Set(problems)], [], `${w}px problems`);
    console.log(w, 'passed');
    await ctx.close();
  }
  await browser.close();
  console.log('page checks:', count);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
