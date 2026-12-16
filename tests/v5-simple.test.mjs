import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { emailLink } from '../src/config/site.mjs';

const out = mkdtempSync(join(tmpdir(), 'lima-v5s-'));
const read = (p) => readFileSync(join(out, p), 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const isText = (p) => /\.(html|xml|txt|svg|json|mjs|css)$/.test(p);

// Service-intent pages (six per language). Slugs come from the shared copy, so a rename cannot go unnoticed.
const svcIds = ['consulting', 'training', 'automation', 'websites', 'software', 'visibility'];
const seo = {
  es: JSON.parse(readFileSync('content/es.json', 'utf8')).v5Simple.seo,
  en: JSON.parse(readFileSync('content/en.json', 'utf8')).v5Simple.seo,
};
const svcPages = ['es', 'en'].flatMap((l) => svcIds.map((id) => `${seo[l].pages[id].slug}index.html`));

const corePages = [
  'index.html',
  'servicios/index.html',
  'proyectos/index.html',
  'nosotros/index.html',
  'herramientas/index.html',
  'dental/index.html',
  'dental/demo/index.html',
  'en/index.html',
  'en/services/index.html',
  'en/work/index.html',
  'en/about/index.html',
  'en/tools/index.html',
  'en/dental/index.html',
  'en/dental/demo/index.html',
];
const pages = [...corePages, ...svcPages];

before(() => {
  execFileSync('node', ['v5-simple/build.mjs'], {
    env: { ...process.env, LIMA_OUT: out },
    stdio: 'pipe',
  });
});

test('v5-simple builds all 26 bilingual routes with noindex, single h1, and valid metadata', () => {
  const titles = new Set();
  for (const f of pages) {
    const html = read(f);
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title && title.length > 10, f);
    assert.ok(!titles.has(title), `duplicate title: ${f}`);
    titles.add(title);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, f);
    assert.equal((html.match(/hreflang=/g) || []).length, 3, f);
  }
  assert.equal(pages.length, 26);
  assert.equal(read('robots.txt'), 'User-agent: *\nDisallow: /\n');
});

test('v5-simple excludes forbidden strings, retired projects (JARVIS/Pulse), and public prices', () => {
  const bad =
    /jarvis|\bpulse\b|experiment|mission[\s_-]*stack|jess[i]ca|limasystems\.n[e]t|34[7][\s.-]*520|@gmail|\bS\/\s?\d|pendiente de aprobación|pending approval/i;
  for (const p of walk(out).filter(isText)) {
    assert.doesNotMatch(readFileSync(p, 'utf8'), bad, p);
  }
});

test('v5-simple exposes only approved contact links and keeps internal routes valid', () => {
  const files = new Set(walk(out).map((p) => p.slice(out.length)));
  for (const f of pages) {
    const html = read(f);
    for (const m of html.matchAll(/href="(tel:[^"]*)"/g)) assert.equal(m[1], 'tel:+51964312984');
    for (const m of html.matchAll(/href="(mailto:[^"]*)"/g)) assert.equal(m[1], emailLink);
    for (const m of html.matchAll(/href="(https:\/\/wa\.me\/[^"?]*)/g))
      assert.equal(m[1], 'https://wa.me/51964312984');

    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      if (/^(https?:|tel:|mailto:)/.test(href)) continue;
      const [path, hash] = href.split('#');
      if (!path) assert.ok(ids.has(hash), `${f} #${hash}`);
      else assert.ok(files.has(path.endsWith('/') ? path + 'index.html' : path), `${f} ${href}`);
    }
  }
});

test('v5-simple portfolio page shows only the four approved projects', () => {
  for (const f of ['proyectos/index.html', 'en/work/index.html']) {
    const html = read(f);
    for (const name of ['Dreamglade', 'Atlas Private Journeys', 'Master Lifting &amp; Rigging', 'Brisa Clara Dental']) {
      assert.ok(html.includes(name), `${f} missing ${name}`);
    }
  }
});

test('v5-simple Brisa Clara Dental demo remains strictly fictional, contactless, and rating-free', () => {
  for (const f of ['dental/demo/index.html', 'en/dental/demo/index.html']) {
    const html = read(f);
    assert.doesNotMatch(html, /wa\.me|tel:|mailto:|aggregateRating|ratingValue|application\/ld\+json/);
    assert.ok(html.includes('class="notice"'), f);
    const external = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)]
      .map((m) => m[1])
      .filter((u) => /^https?:/.test(u));
    assert.deepEqual(external, [], f);
  }
});

test('v5-simple loads no third-party fonts or scripts, and every local asset reference exists', () => {
  const files = new Set(walk(out).map((p) => p.slice(out.length)));
  const css = ['site.css', 'demo.css'].map((f) => read(f)).join('\n');
  for (const f of pages) {
    const html = read(f);
    assert.doesNotMatch(html, /googleapis|gstatic|<script[^>]*src="https?:/i, f);
    const refs = [
      ...html.matchAll(/(?:src|href)="(\/[^"#?]*\.(?:webp|woff2|svg|css|mjs))"/g),
      ...html.matchAll(/srcset="([^"]+)"/g),
    ].flatMap((m) => (m[1].includes(' ') ? m[1].split(',').map((x) => x.trim().split(' ')[0]) : [m[1]]));
    for (const ref of refs) assert.ok(files.has(ref), `${f} references missing ${ref}`);
  }
  assert.doesNotMatch(css, /googleapis|gstatic|@import/);
  for (const m of css.matchAll(/url\((\/[^)]+)\)/g)) assert.ok(files.has(m[1]), `css references missing ${m[1]}`);
});

test('v5-simple services pages keep four categories and the full capability list in both languages', () => {
  const need = {
    'servicios/index.html': ['Sitio web y Google', 'WhatsApp y automatización', 'IA práctica y capacitación', 'Software y soporte técnico',
      'Tiendas en línea', 'Auditoría digital', 'Consultoría e implementación de IA', 'Capacitación en IA para personas y equipos', 'Análisis de datos', 'Software y aplicaciones a medida', 'Soporte tecnológico continuo'],
    'en/services/index.html': ['Websites &amp; Google visibility', 'WhatsApp &amp; automation', 'Practical AI &amp; training', 'Custom software &amp; support',
      'Online stores', 'Digital business audit', 'AI consulting and implementation', 'AI training for individuals and teams', 'Data analysis', 'Custom software and applications', 'Ongoing technology support'],
  };
  for (const [f, list] of Object.entries(need)) {
    const html = read(f);
    assert.equal((html.match(/<details class="vs-ledger-row"/g) || []).length, 4, f);
    for (const t of list) assert.ok(html.includes(t), `${f} missing ${t}`);
    assert.doesNotMatch(html, /\bS\/\s?\d|\$\s?\d/, f);
  }
  // home cards deep-link to the matching category
  for (const f of ['index.html', 'en/index.html']) {
    const ids = [...read(f).matchAll(/class="vs-way-card" href="[^"]*#cat-([a-z]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ['web', 'whatsapp', 'ia', 'software'], f);
  }
});

test('v5-simple labels the AI-generated photographs and keeps the fictional clinic marked', () => {
  const need = { es: /generad[ao]s? con IA/, en: /AI-generated/ };
  for (const [f, lang] of [['dental/index.html', 'es'], ['dental/demo/index.html', 'es'], ['en/dental/index.html', 'en'], ['en/dental/demo/index.html', 'en']]) {
    assert.match(read(f), need[lang], f);
  }
  for (const f of ['dental/demo/index.html', 'en/dental/demo/index.html']) {
    assert.match(read(f), /<meta name="robots" content="noindex, nofollow">/);
    assert.match(read(f), /bc-photo-note/);
  }
  for (const f of ['index.html', 'en/index.html']) assert.match(read(f), /<figcaption>(Imagen generada con IA|AI-generated image)<\/figcaption>/);
});

test('v5-simple publish build: sitemap lists the 24 public pages with hreflang alternates and the demo stays noindex', () => {
  const pub = mkdtempSync(join(tmpdir(), 'lima-v5pub-'));
  execFileSync('node', ['v5-simple/build.mjs'], { env: { ...process.env, LIMA_OUT: pub, LIMA_PUBLISH: '1' }, stdio: 'pipe' });
  const sitemap = readFileSync(join(pub, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 24);
  assert.equal((sitemap.match(/hreflang="es-PE"/g) || []).length, 24);
  assert.equal((sitemap.match(/hreflang="en"/g) || []).length, 24);
  assert.ok(locs.every((u) => u.startsWith('https://limasystems.digital/')));
  assert.ok(!locs.some((u) => u.includes('/demo/')));
  const robotsTxt = readFileSync(join(pub, 'robots.txt'), 'utf8');
  assert.match(robotsTxt, /User-agent: \*\nAllow: \//);
  assert.match(robotsTxt, /User-agent: OAI-SearchBot\nAllow: \//);
  assert.match(robotsTxt, /Sitemap: https:\/\/limasystems\.digital\/sitemap\.xml/);
  assert.doesNotMatch(robotsTxt, /Disallow/);
  assert.match(readFileSync(join(pub, 'index.html'), 'utf8'), /content="index, follow, max-image-preview:large"/);
  for (const d of ['dental/demo/index.html', 'en/dental/demo/index.html']) {
    assert.match(readFileSync(join(pub, d), 'utf8'), /content="noindex, nofollow"/);
  }
});

test('migration safety: a publish build of v5-simple keeps every URL, canonical, hreflang and robots rule of the current site', () => {
  const run = (script, dir) =>
    execFileSync('node', [script], { env: { ...process.env, LIMA_OUT: dir, LIMA_PUBLISH: '1' }, stdio: 'pipe' });
  const prod = mkdtempSync(join(tmpdir(), 'lima-cur-'));
  const next = mkdtempSync(join(tmpdir(), 'lima-v5mig-'));
  run('inteligente/build.mjs', prod);
  run('v5-simple/build.mjs', next);
  const tag = (html, re) => (html.match(re) || [])[1];
  const routes = walk(prod).filter((p) => p.endsWith('index.html')).map((p) => p.slice(prod.length));
  assert.ok(routes.length >= 6);
  for (const r of routes) {
    const a = readFileSync(join(prod, r), 'utf8');
    const b = readFileSync(join(next, r), 'utf8'); // throws if the URL disappears
    for (const re of [/rel="canonical" href="([^"]*)"/, /name="robots" content="([^"]*)"/, /<html lang="([^"]*)"/]) {
      assert.equal(tag(b, re), tag(a, re), `${r} ${re}`);
    }
    const hl = (h) => [...h.matchAll(/hreflang="([^"]*)" href="([^"]*)"/g)].map((m) => m[1] + m[2]).sort();
    assert.deepEqual(hl(b), hl(a), `${r} hreflang`);
    assert.match(b, /property="og:title"/, r);
  }
  const locs = (d) => [...readFileSync(join(d, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const kept = new Set(locs(next));
  for (const u of locs(prod)) assert.ok(kept.has(u), `sitemap lost ${u}`);
  // Same crawl rules as before; the only addition is the explicit OAI-SearchBot (ChatGPT search) allow group.
  assert.equal(
    readFileSync(join(next, 'robots.txt'), 'utf8').replace('User-agent: OAI-SearchBot\nAllow: /\n\n', ''),
    readFileSync(join(prod, 'robots.txt'), 'utf8')
  );
  assert.ok(walk(next).some((p) => p.endsWith('/mark.svg') && !p.includes('/assets/')), 'root favicon URL /mark.svg must keep working');
  // pages that link out to the home page must still be able to reach the existing redirects' targets
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const { destination } of vercel.redirects) {
    const path = destination.split('#')[0];
    walk(next).some((p) => p.endsWith(join(path, 'index.html'))) || assert.fail(`redirect target missing: ${destination}`);
  }
});

test('existing /auditoria and /en/audit redirects still land on a real #services anchor', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const { destination } of vercel.redirects) {
    const [path, hash] = destination.split('#');
    const html = read((path === '/' ? '' : path.slice(1)) + 'index.html');
    assert.ok(new RegExp(` id="${hash}"`).test(html), `${destination} has no #${hash} on the page`);
  }
});

test('portfolio is exactly the four approved projects, with no retired projects or unverifiable locations', () => {
  for (const f of ['proyectos/index.html', 'en/work/index.html']) {
    const html = read(f);
    const names = [...html.matchAll(/<h[23][^>]*>([^<]+)<\/h[23]>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
    for (const n of ['Dreamglade', 'Atlas Private Journeys', 'Master Lifting & Rigging', 'Brisa Clara Dental']) {
      assert.ok(names.includes(n), `${f} is missing ${n}`);
    }
    assert.equal(names.filter((n) => /dreamglade|atlas|master lifting|brisa clara/i.test(n)).length, 4, f);
    assert.doesNotMatch(html, /jarvis|industry pulse|pulse|mission[\s_-]*stack/i, f);
  }
  // Master Lifting is private and its location is not independently verifiable: no geography anywhere in the public build.
  for (const p of walk(out).filter(isText)) {
    assert.doesNotMatch(readFileSync(p, 'utf8'), /new york|nueva york|new jersey|nueva jersey/i, p);
  }
});

test('service-intent pages: 12 pages, unique intent, answer block, FAQ markup that matches visible text', () => {
  for (const l of ['es', 'en']) {
    const descs = new Set();
    for (const id of svcIds) {
      const p = seo[l].pages[id];
      const f = `${p.slug}index.html`;
      const html = read(f);
      assert.ok(p.metaTitle.length <= 66, `${f} title too long (${p.metaTitle.length})`);
      assert.ok(p.metaDescription.length >= 110 && p.metaDescription.length <= 175, `${f} description length ${p.metaDescription.length}`);
      assert.ok(!descs.has(p.metaDescription), `${f} duplicate description`);
      descs.add(p.metaDescription);
      assert.ok(html.includes(`<h1 class="vs-display-sm">${p.h1.replace(/&/g, '&amp;')}</h1>`), f);
      assert.ok(html.includes('id="answer"'), `${f} needs a direct answer block`);
      assert.equal((html.match(/class="vs-faq-item"/g) || []).length, p.faq.length, f);
      assert.ok(p.faq.length >= 5, f);
      assert.ok(p.examples.length === 3 && p.steps.length === 4, f);
      const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      assert.equal(ld.length, 1, f);
      const types = ld[0]['@graph'].map((n) => n['@type']);
      assert.deepEqual(types, ['Organization', 'Service', 'BreadcrumbList', 'FAQPage'], f);
      const faq = ld[0]['@graph'][3].mainEntity;
      assert.equal(faq.length, p.faq.length);
      for (const [k, [q, a]] of p.faq.entries()) {
        assert.equal(faq[k].name, q);
        assert.equal(faq[k].acceptedAnswer.text, a);
        assert.ok(html.includes(q.replace(/&/g, '&amp;')) && html.includes(a.replace(/&/g, '&amp;')), `${f} FAQ not visible: ${q}`);
      }
      const org = ld[0]['@graph'][0];
      assert.equal(org.address, undefined, 'no postal address may be published');
      assert.equal(org.geo, undefined);
      assert.deepEqual(ld[0]['@graph'][1].areaServed.map((a) => a.name), ['Lima', 'Peru']);
      // hreflang pair is reciprocal and canonical is self-referencing
      const other = seo[l === 'es' ? 'en' : 'es'].pages[id].slug;
      assert.ok(html.includes(`hreflang="${l === 'es' ? 'en' : 'es-PE'}" href="https://limasystems.digital/${other}"`), f);
      assert.ok(html.includes(`rel="canonical" href="https://limasystems.digital/${p.slug}"`), f);
      // links to the three other sections and a contact path
      assert.ok(html.includes('https://wa.me/51964312984?text='), f);
      assert.ok(html.includes(emailLink), f);
      assert.equal((html.match(/class="vs-way-card" href="\/[^"]*"/g) || []).length >= 4, true, f);
    }
  }
});

test('service-intent pages: every page is linked from home, services, footer and the sitemap', () => {
  for (const [l, home, services] of [['es', 'index.html', 'servicios/index.html'], ['en', 'en/index.html', 'en/services/index.html']]) {
    for (const id of svcIds) {
      const href = `href="/${seo[l].pages[id].slug}"`;
      for (const f of [home, services]) assert.ok(read(f).includes(href), `${f} must link to ${href}`);
      assert.ok(read(home).includes(`<nav class="vs-footer-svc"`) && read(home).split('vs-footer-svc')[1].includes(href), 'footer link');
      assert.ok(read('sitemap.xml').includes(`<loc>https://limasystems.digital/${seo[l].pages[id].slug}</loc>`));
    }
  }
});

test('social sharing tags, branded 404 and no-address schema', () => {
  for (const f of pages) {
    if (f.includes('/demo/')) continue;
    const html = read(f);
    if (!/og:image/.test(html)) continue;
    assert.match(html, /name="twitter:card" content="summary_large_image"/, f);
    assert.match(html, /property="og:image" content="https:\/\/[^"]+\.(jpg|webp)"/, f);
  }
  for (const f of ['index.html', 'en/index.html', 'servicios/index.html', 'en/services/index.html']) {
    assert.match(read(f), /og-lima-systems\.jpg/, f);
  }
  const notFound = read('404.html');
  assert.match(notFound, /name="robots" content="noindex, follow"/);
  assert.doesNotMatch(notFound, /rel="canonical"/);
  assert.ok(statSync(join(out, 'assets/og-lima-systems.jpg')).size > 20000);
  for (const p of walk(out).filter((q) => q.endsWith('.html'))) {
    assert.doesNotMatch(readFileSync(p, 'utf8'), /PostalAddress|streetAddress|"geo"/, p);
  }
});

test('analytics is off by default and, when enabled, is cookieless, same-origin and event-only', () => {
  assert.ok(!walk(out).some((p) => p.endsWith('analytics.mjs')));
  for (const f of pages) assert.doesNotMatch(read(f), /analytics\.mjs|_vercel\/insights/, f);
  const on = mkdtempSync(join(tmpdir(), 'lima-v5an-'));
  execFileSync('node', ['v5-simple/build.mjs'], { env: { ...process.env, LIMA_OUT: on, LIMA_PUBLISH: '1', LIMA_ANALYTICS: '1' }, stdio: 'pipe' });
  const script = readFileSync(join(on, 'analytics.mjs'), 'utf8');
  assert.match(readFileSync(join(on, 'index.html'), 'utf8'), /<script type="module" src="\/analytics\.mjs"><\/script>/);
  assert.doesNotMatch(script, /document\.cookie|localStorage|sessionStorage|https?:\/\/(?!wa\.me\/)/);
  for (const name of ['whatsapp_click', 'email_click', 'phone_click', 'assessment_sent']) assert.ok(script.includes(name), name);
});
