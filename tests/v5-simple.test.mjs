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
