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

const pages = [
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

before(() => {
  execFileSync('node', ['v5-simple/build.mjs'], {
    env: { ...process.env, LIMA_OUT: out },
    stdio: 'pipe',
  });
});

test('v5-simple builds all 14 bilingual routes with noindex, single h1, and valid metadata', () => {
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

test('v5-simple publish build: sitemap lists the 12 public pages and the demo stays noindex', () => {
  const pub = mkdtempSync(join(tmpdir(), 'lima-v5pub-'));
  execFileSync('node', ['v5-simple/build.mjs'], { env: { ...process.env, LIMA_OUT: pub, LIMA_PUBLISH: '1' }, stdio: 'pipe' });
  const sitemap = readFileSync(join(pub, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 12);
  assert.ok(locs.every((u) => u.startsWith('https://limasystems.digital/')));
  assert.ok(!locs.some((u) => u.includes('/demo/')));
  assert.match(readFileSync(join(pub, 'robots.txt'), 'utf8'), /Allow: \//);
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
  assert.equal(readFileSync(join(next, 'robots.txt'), 'utf8'), readFileSync(join(prod, 'robots.txt'), 'utf8'));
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
