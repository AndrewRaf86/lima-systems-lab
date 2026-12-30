// Lima Systems public website (Version 05 editorial identity), bilingual: Peruvian Spanish (/) and US English (/en/).
// Static output, no framework. Content lives in v5-simple/content/*.mjs (services, guides, core pages)
// and content/*.json (shared UI strings, assessment copy, dental pages).
// LIMA_OUT sets the output folder (default: dist/v5-simple). LIMA_PUBLISH=1 makes non-demo pages indexable.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { site, tel, emailLink, digits, wa, clinicPreview, sprintLabel } from '../src/config/site.mjs';
import { language } from '../src/demos.mjs';
import { serviceOrder, offers as offerMap, services } from './content/services.mjs';
import { guideOrder, guides } from './content/guides.mjs';
import * as core from './content/core.mjs';
import { demos } from './content/demos.mjs';
import { sprint } from './content/sprint.mjs';
import { renderDoc } from './demos/docs.mjs';

const out = process.env.LIMA_OUT || 'dist/v5-simple';
const publish = process.env.LIMA_PUBLISH === '1';
const robots = publish ? 'index, follow, max-image-preview:large' : site.robots;
const analytics = publish && process.env.LIMA_ANALYTICS !== '0';
const vercelInsights = publish && process.env.LIMA_VERCEL_ANALYTICS === '1';
const ogImage = '/assets/og-lima-systems.jpg';
const orgId = `${site.origin}/#organization`;
const published = '2026-12-17';
// Pages whose content changed on 30 December 2026: only their sitemap date moves.
const updated = { date: '2026-12-30', keys: new Set(['home', 'services', 'demos', 'sprint', 'svc-consulting', 'svc-training', 'peru', 'us', 'privacy']) };
const LANGS = ['es', 'en'];

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const preloadFont = (f) => `<link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`;
const siteFontPreload = ['instrument-serif-400.woff2', 'archivo-var.woff2', 'jakarta-var.woff2'].map(preloadFont).join('\n  ');
const mark = `<svg aria-hidden="true" width="28" height="24" viewBox="0 0 44 36" fill="currentColor"><path d="M0 33 13 3h8L8 33zm12 0L25 3h8L20 33zm12 0 7-16h8l-4 9h9l-3 7Z"/></svg>`;
const chatIcon = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7.5 7.2q.9-.9 1.9-.4l1.3 2.8-1 1.5q1.1 2.2 3.4 3.2l1.5-1.3 2.8 1.4q0 3.5-4.2 2.2-5.7-2-6.3-7.4z"/></svg>`;
const menuIcon = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
const arrowRight = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 5 7 7-7 7"/></svg>`;
const arrowUpRight = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`;
const caret = `<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;

mkdirSync(join(out, 'assets'), { recursive: true });
mkdirSync(join(out, 'src/config'), { recursive: true });
mkdirSync(join(out, 'content'), { recursive: true });

// Assets & scripts
for (const f of ['dental-suite.webp', 'dental-suite-700.webp', 'og-lima-systems.jpg']) {
  cpSync(`v5-simple/assets/${f}`, join(out, 'assets', f));
}
cpSync('v5-simple/assets/fonts', join(out, 'assets/fonts'), { recursive: true });
cpSync('v5-simple/site.css', join(out, 'site.css'));
cpSync('v5-simple/demo.css', join(out, 'demo.css'));
cpSync('v5-simple/nav.mjs', join(out, 'nav.mjs'));
cpSync('v5-simple/demos', join(out, 'demos-js'), { recursive: true });
if (analytics) cpSync('v5-simple/analytics.mjs', join(out, 'analytics.mjs'));
cpSync('inteligente/assess.mjs', join(out, 'assess.mjs'));
cpSync('directo/clinic.mjs', join(out, 'clinic.mjs'));
cpSync('src/demos.mjs', join(out, 'src/demos.mjs'));

// Public bundle only: never leak unpublished internal offers or pricing tables into built dist/
const pickPublic = (code) => {
  const c = JSON.parse(readFileSync(`content/${code}.json`, 'utf8'));
  return {
    lang: c.lang,
    nav: c.nav,
    demo: { fallback: c.demo.fallback },
    dental: { template: c.dental.template, copied: c.dental.copied },
    inteligente: { assess: c.inteligente.assess },
  };
};
for (const code of LANGS) {
  writeFileSync(join(out, `content/${code}.json`), JSON.stringify(pickPublic(code)));
}

writeFileSync(
  join(out, 'src/config/site.mjs'),
  `// Generated public configuration. Contact and demo clinic only.
export const site=Object.freeze(${JSON.stringify({ name: site.name, origin: site.origin, phone: site.phone, email: site.email, paths: site.paths })})
export const digits=${JSON.stringify(digits)}
export const tel=${JSON.stringify(tel)}
export const wa=${JSON.stringify(wa)}
export const emailLink=${JSON.stringify(emailLink)}
export const clinicPreview=Object.freeze(${JSON.stringify(clinicPreview)})
export function whatsapp(copy,intent='general'){
  if(!Object.hasOwn(copy.messages,intent)) throw new RangeError('Unknown contact intent')
  return wa+'?text='+encodeURIComponent(copy.messages[intent])
}
`
);

const save = (routePath, text) => {
  const full = join(out, routePath);
  mkdirSync(full.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(full, text);
};

const markSvg = mark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#B82A14');
save('assets/mark.svg', markSvg);
// Production serves the favicon at /mark.svg today; keep that URL alive.
save('mark.svg', markSvg);

// ---------------------------------------------------------------------------------------------
// Routes. Every key exists in both languages so the language switch always lands on the equivalent page.
// ---------------------------------------------------------------------------------------------
const prefix = (code) => (code === 'en' ? '/en/' : '/');
const routeMap = { es: {}, en: {} };
for (const code of LANGS) {
  const base = prefix(code);
  const r = routeMap[code];
  r.home = base;
  r.services = code === 'es' ? '/servicios/' : '/en/services/';
  r.review = '/' + core.review[code].slug;
  r.work = '/' + core.projects[code].slug;
  r.about = '/' + core.about[code].slug;
  r.contact = '/' + core.contact[code].slug;
  r.peru = '/' + core.markets[code].peru.slug;
  r.us = '/' + core.markets[code].us.slug;
  r.privacy = '/' + core.legal[code].privacy.slug;
  r.terms = '/' + core.legal[code].terms.slug;
  r.guides = '/' + guides[code].index.slug;
  r.dental = base + 'dental/';
  r.demos = '/' + demos[code].slug;
  r.sprint = '/' + sprint[code].slug;
  for (const id of serviceOrder) r['svc-' + id] = '/' + services[code][id].slug;
  for (const id of guideOrder) r['guide-' + id] = '/' + guides[code][id].slug;
}

const indexableKeys = [
  'home', 'services', 'review', 'demos', 'sprint', ...serviceOrder.map((id) => 'svc-' + id), 'peru', 'us', 'work', 'about', 'contact',
  'guides', ...guideOrder.map((id) => 'guide-' + id), 'dental', 'privacy', 'terms',
];

const sitemapEntry = (key, code) => {
  const es = site.origin + routeMap.es[key];
  const en = site.origin + routeMap.en[key];
  return `<url><loc>${site.origin + routeMap[code][key]}</loc><lastmod>${updated.keys.has(key) ? updated.date : published}</lastmod><xhtml:link rel="alternate" hreflang="es-PE" href="${es}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${es}"/></url>`;
};
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${LANGS.flatMap(
  (code) => indexableKeys.map((k) => sitemapEntry(k, code))
).join('')}</urlset>`;

if (publish) {
  // OAI-SearchBot (ChatGPT search) is named on purpose so the intent is visible in audits.
  save('robots.txt', `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`);
  save('sitemap.xml', sitemapXml);
} else {
  // Previews and local builds: never indexable, never advertise a sitemap.
  save('robots.txt', 'User-agent: *\nDisallow: /\n');
  save('sitemap.xml', sitemapXml);
}

const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const waUrl = (text) => wa + '?text=' + encodeURIComponent(text);

// ---------------------------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------------------------
function layout({ c, code, pageKey, title, description, mainHtml, extraScripts = [], schema = '', robotsOverride = '', bare = false, market = 'general', service = '' }) {
  const ui = core.ui[code];
  const f = core.footer[code];
  const r = routeMap[code];
  const esPath = routeMap.es[pageKey];
  const enPath = routeMap.en[pageKey];
  const canonical = site.origin + r[pageKey];
  const cur = (key, extra = '') => (pageKey === key ? ' aria-current="page"' : extra);
  const isSvc = pageKey.startsWith('svc-') || pageKey === 'services' || pageKey === 'sprint';
  const isGuide = pageKey.startsWith('guide-') || pageKey === 'guides';

  const menuGroups = offerMap
    .map((o) => {
      const ov = core.servicesOverview[code].offers.find((x) => x.id === o.id);
      const links = o.page ? [[r.review, ov.t, 'review'], [r.sprint, sprint[code].nav, 'sprint']] : o.under.map((id) => [r['svc-' + id], services[code][id].nav, 'svc-' + id]);
      return `<div class="vs-menu-group"><span class="vs-mono">${esc(ov.t)}</span>${links
        .map(([href, label, key]) => `<a href="${esc(href)}"${pageKey === key ? ' aria-current="page"' : ''}>${esc(label)}</a>`)
        .join('')}</div>`;
    })
    .join('');

  return `<!doctype html>
<html lang="${esc(c.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robotsOverride || robots)}">
  ${
    bare
      ? ''
      : `<link rel="canonical" href="${esc(canonical)}">
  <link rel="alternate" hreflang="es-PE" href="${esc(site.origin + esPath)}">
  <link rel="alternate" hreflang="en" href="${esc(site.origin + enPath)}">
  <link rel="alternate" hreflang="x-default" href="${esc(site.origin + esPath)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="${code === 'es' ? 'es_PE' : 'en_US'}">
  <meta property="og:locale:alternate" content="${code === 'es' ? 'en_US' : 'es_PE'}">
  <meta property="og:image" content="${esc(site.origin + ogImage)}">
  <meta property="og:image:width" content="1344">
  <meta property="og:image:height" content="756">
  <meta property="og:image:alt" content="${esc(f.tagline)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(site.origin + ogImage)}">`
  }
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  ${siteFontPreload}
  <link rel="stylesheet" href="/site.css">
  ${schema}
  <script type="module" src="/nav.mjs"></script>
  ${analytics ? '<script type="module" src="/analytics.mjs"></script>' : ''}
  ${vercelInsights ? '<script defer src="/_vercel/insights/script.js"></script>' : ''}
  ${extraScripts.map((src) => `<script type="module" src="${esc(src)}"></script>`).join('')}
</head>
<body id="top">
  <a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <header class="vs-header">
    <div class="vs-wrap vs-header-inner">
      <a class="vs-brand" href="${esc(r.home)}">${mark}<span>LIMA SYSTEMS</span></a>
      <nav id="vs-nav" class="vs-nav" aria-label="${esc(ui.navLabel)}">
        <details class="vs-svc-menu"${isSvc ? ' data-current' : ''}>
          <summary${isSvc ? ' class="is-current"' : ''}>${esc(ui.services)} ${caret}</summary>
          <div class="vs-svc-panel">
            <a class="vs-menu-all" href="${esc(r.services)}"${cur('services')}>${esc(ui.allServices)} →</a>
            ${menuGroups}
          </div>
        </details>
        <a href="${esc(r.demos)}"${cur('demos')}>${esc(ui.demos)}</a>
        <a href="${esc(r.work)}"${cur('work')}>${esc(ui.projects)}</a>
        <a href="${esc(r.guides)}"${isGuide ? ' aria-current="page"' : ''}>${esc(ui.guides)}</a>
        <a href="${esc(r.about)}"${cur('about')}>${esc(ui.about)}</a>
        <a href="${esc(r.contact)}"${cur('contact')}>${esc(ui.contact)}</a>
      </nav>
      <div class="vs-header-right">
        <div class="vs-lang" role="group" aria-label="${esc(c.nav.language)}">
          <a href="${esc(esPath)}" lang="es-PE" hreflang="es-PE" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enPath)}" lang="en" hreflang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <a class="vs-btn vs-btn--vermilion vs-hide-sm" href="${esc(r.review)}">${esc(ui.ctaShort)}</a>
        <button class="vs-menu-btn" type="button" id="toggle" aria-controls="vs-nav" aria-expanded="false" aria-label="${esc(c.nav.menu)}">${menuIcon}</button>
      </div>
    </div>
  </header>

  <main id="main" data-market="${esc(market)}"${service ? ` data-service="${esc(service)}"` : ''}>
    ${mainHtml}

    <section class="vs-closing" id="contact-cta">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-bright">${esc(f.closingEyebrow)}</span>
        <h2 class="vs-closing-display">${esc(f.closingTitle)}</h2>
        <div class="vs-closing-grid">
          <div>
            <p class="vs-dark-lead">${esc(f.closingBody)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" href="${esc(r.review)}">${esc(ui.cta)}</a>
              <a class="vs-btn vs-btn--outline-light vs-btn--lg" data-consult href="${esc(waUrl(core.wa[code][market === 'PE' ? 'pe' : market === 'US' ? 'us' : 'general']))}">${chatIcon}<span>${esc(ui.whatsapp)}</span></a>
              <a class="vs-btn vs-btn--outline-light vs-btn--lg" data-consult href="${esc(emailLink)}">${esc(site.email)}</a>
            </div>
          </div>
          <div class="vs-closing-meta">
            <div><span class="vs-mono vs-muted-light">${esc(f.callLabel)}</span><a href="${esc(tel)}">${esc(site.phone)}</a></div>
            <div><span class="vs-mono vs-muted-light">${esc(f.emailLabel)}</span><a href="${esc(emailLink)}">${esc(site.email)}</a></div>
            <div><span class="vs-mono vs-muted-light">${esc(f.locationLabel)}</span><p>${esc(ui.footerLocation)}</p></div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="vs-footer">
    <div class="vs-wrap vs-footer-inner">
      <div class="vs-footer-top">
        <a class="vs-brand vs-brand--light" href="${esc(r.home)}">${mark}<span>LIMA SYSTEMS</span></a>
        <p class="vs-footer-tag">${esc(f.tagline)}</p>
      </div>
      <nav class="vs-footer-cols" aria-label="${esc(ui.footerNav)}">
        <div>
          <span class="vs-mono">${esc(ui.services)}</span>
          <a href="${esc(r.review)}">${esc(core.review[code].h1)}</a>
          <a href="${esc(r.sprint)}">${esc(sprint[code].nav)}</a>
          ${serviceOrder.map((id) => `<a href="${esc(r['svc-' + id])}">${esc(services[code][id].nav)}</a>`).join('')}
        </div>
        <div>
          <span class="vs-mono">${esc(ui.markets)}</span>
          <a href="${esc(r.peru)}">${esc(ui.peru)}</a>
          <a href="${esc(r.us)}">${esc(ui.us)}</a>
          <a href="${esc(r.work)}">${esc(ui.projects)}</a>
          <a href="${esc(r.demos)}">${esc(ui.demos)}</a>
          <a href="${esc(r.dental)}">${esc(code === 'es' ? 'Clínicas dentales' : 'Dental clinics')}</a>
        </div>
        <div>
          <span class="vs-mono">${esc(ui.guidesLabel)}</span>
          <a href="${esc(r.guides)}">${esc(ui.allServices === 'Todos los servicios' ? 'Todas las guías' : 'All guides')}</a>
          ${guideOrder.map((id) => `<a href="${esc(r['guide-' + id])}">${esc(guides[code][id].nav)}</a>`).join('')}
        </div>
        <div>
          <span class="vs-mono">${esc(ui.contact)}</span>
          <a href="${esc(r.contact)}">${esc(ui.contact)}</a>
          <a href="${esc(r.about)}">${esc(ui.about)}</a>
          <a href="${esc(emailLink)}">${esc(site.email)}</a>
          <a href="${esc(tel)}">${esc(site.phone)}</a>
          <span class="vs-mono">${esc(ui.legal)}</span>
          <a href="${esc(r.privacy)}">${esc(ui.privacy)}</a>
          <a href="${esc(r.terms)}">${esc(ui.terms)}</a>
        </div>
      </nav>
      <div class="vs-footer-bottom">
        <span>© 2026 ${esc(site.name)} · ${esc(ui.footerLocation)} · <span data-lima-clock>PET</span></span>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

// ---------------------------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------------------------
const org = (code) => ({
  '@type': 'Organization',
  '@id': orgId,
  name: site.name,
  url: site.origin,
  telephone: site.phone,
  email: site.email,
  description: core.home[code].metaDescription,
  slogan: core.footer[code].tagline,
  areaServed: [
    { '@type': 'Country', name: 'Peru' },
    { '@type': 'Country', name: 'United States' },
  ],
  knowsLanguage: ['es-PE', 'en'],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'customer support', telephone: site.phone, email: site.email, availableLanguage: ['es', 'en'] },
  ],
});

const breadcrumb = (code, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], idx) => ({ '@type': 'ListItem', position: idx + 1, name, item: site.origin + path })),
});
const faqSchema = (faq) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, text]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text } })),
});

const subhero = (code, { back, backHref, h1, lead, extra = '', eyebrow = '' }) => `
    <section class="vs-subhero">
      <div class="vs-wrap">
        ${back ? `<a class="vs-back" href="${esc(backHref)}">← ${esc(back)}</a>` : ''}
        ${eyebrow ? `<span class="vs-mono vs-vermilion-text vs-block">${esc(eyebrow)}</span>` : ''}
        <h1 class="vs-display-sm">${esc(h1)}</h1>
        <p class="vs-lead">${esc(lead)}</p>
        ${extra}
      </div>
    </section>`;

const faqBlock = (title, faq, tint = false) => `
    <section class="vs-section${tint ? ' vs-section--tint' : ''}">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(title)}</h2>
        <div class="vs-faq-list">
          ${faq.map(([q, ans]) => `<details class="vs-faq-item"><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}
        </div>
      </div>
    </section>`;

const answerBlock = (code, text) => `
    <section class="vs-section vs-section--tint" id="answer">
      <div class="vs-wrap vs-faq-wrap">
        <span class="vs-mono vs-vermilion-text">${esc(core.ui[code].answerLabel)}</span>
        <p class="vs-lead vs-answer">${esc(text)}</p>
      </div>
    </section>`;

const box = (b) => {
  const fictional = /FICTI/i.test(b.label);
  return `<aside class="vs-box${fictional ? ' vs-box--fictional' : ''}"><span class="vs-mono ${fictional ? 'vs-vermilion-text' : ''}">${esc(b.label)}</span>${(b.p || []).map((t) => `<p>${esc(t)}</p>`).join('')}${b.ul ? `<ul>${b.ul.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</aside>`;
};
const table = (t) =>
  `<div class="vs-table-wrap" tabindex="0" role="region" aria-label="${esc(t.caption || t.head.join(', '))}"><table class="vs-table"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows
    .map((row) => `<tr>${row.map((cell, k) => (k === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`)).join('')}</tr>`)
    .join('')}</tbody></table></div>`;

// Generic content section: h2 + paragraphs + lists + callout boxes + table + external links.
const sectionBody = (sec) => `
        ${sec.h2 ? `<h2>${esc(sec.h2)}</h2>` : ''}
        ${(sec.p || []).map((t) => `<p class="vs-body-p">${esc(t)}</p>`).join('')}
        ${sec.ul && sec.ul.length ? `<ul class="vs-limits-ul">${sec.ul.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${sec.ol && sec.ol.length ? `<ol class="vs-limits-ul vs-limits-ol">${sec.ol.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
        ${sec.box ? box(sec.box) : ''}
        ${sec.table ? table(sec.table) : ''}
        ${sec.box2 ? box(sec.box2) : ''}
        ${(sec.p2 || []).map((t) => `<p class="vs-body-p">${esc(t)}</p>`).join('')}
        ${sec.links && sec.links.length ? `<ul class="vs-limits-ul">${sec.links.map(([label, href]) => `<li><a class="vs-text-cta" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${arrowUpRight}</a></li>`).join('')}</ul>` : ''}`;

const sectionWrap = (sec, idx, narrow = true) => `
    <section class="vs-section${idx % 2 === 1 ? ' vs-section--tint' : ''}">
      <div class="vs-wrap${narrow ? ' vs-faq-wrap' : ''}">${sectionBody(sec)}
      </div>
    </section>`;

const svcCard = (code, id, numberIndex) => {
  const p = services[code][id];
  return `
            <a class="vs-way-card" href="${esc(routeMap[code]['svc-' + id])}">
              ${numberIndex === undefined ? '' : `<span class="vs-mono vs-vermilion-text">0${numberIndex + 1}</span>`}
              <h3>${esc(p.nav)}</h3>
              <p>${esc(p.cardBody)}</p>
              <span class="vs-mono vs-vermilion-text">${esc(core.ui[code].seePage)} →</span>
            </a>`;
};
const guideCard = (code, id) => {
  const g = guides[code][id];
  return `
            <a class="vs-way-card" href="${esc(routeMap[code]['guide-' + id])}">
              <span class="vs-mono vs-vermilion-text">${esc(core.ui[code].guideBy)}</span>
              <h3>${esc(g.nav)}</h3>
              <p>${esc(g.metaDescription)}</p>
              <span class="vs-mono vs-vermilion-text">${esc(core.ui[code].readGuide)} →</span>
            </a>`;
};

const guidesSection = (code, ids, tint = false) => `
    <section class="vs-section${tint ? ' vs-section--tint' : ''}">
      <div class="vs-wrap">
        <h2>${esc(core.ui[code].relatedGuides)}</h2>
        <div class="vs-four-grid vs-svc-grid">${ids.map((gid) => guideCard(code, gid)).join('')}</div>
      </div>
    </section>`;

const flowDiagram = (code, id = 'flow-label') => `
        <figure class="vs-flow" aria-labelledby="${id}">
          <figcaption id="${id}" class="vs-mono vs-vermilion-text">${esc(core.ui[code].flowLabel)}</figcaption>
          <ol class="vs-flow-list">
            ${core.flow[code].map((step, k) => `<li${k === 3 ? ' class="is-human"' : ''}><span class="vs-flow-n">0${k + 1}</span><span>${esc(step)}</span></li>`).join('')}
          </ol>
        </figure>`;

// Small callouts that send visitors to the sprint or to one demo.
const callout = ({ eyebrow, title, body, href, cta }, tint = false) => `
    <section class="vs-section${tint ? ' vs-section--tint' : ''}">
      <div class="vs-wrap vs-audit-grid">
        <div><span class="vs-mono vs-vermilion-text">${esc(eyebrow)}</span><h2>${esc(title)}</h2><p class="vs-lead">${esc(body)}</p></div>
        <a class="vs-btn vs-btn--black vs-btn--lg" href="${esc(href)}">${esc(cta)}</a>
      </div>
    </section>`;
const sprintCallout = (code, tint) => {
  const S = sprint[code];
  return callout({ eyebrow: S.eyebrow, title: S.homeTitle, body: S.homeBody, href: routeMap[code].sprint, cta: S.homeCta }, tint);
};
const demoCallout = (code, d, tint) => callout({ eyebrow: demos[code].noticeLabel, title: d.t, body: d.d, href: `${routeMap[code].demos}#${d.a}`, cta: d.cta }, tint);

const reviewPrimary = (code, cls = 'vs-btn vs-btn--black vs-btn--lg') => `<a class="${cls}" href="${esc(routeMap[code].review)}">${esc(core.ui[code].cta)}</a>`;
const waButton = (code, text, cls = 'vs-btn vs-btn--line vs-btn--lg') => `<a class="${cls}" data-consult href="${esc(waUrl(text))}">${chatIcon}<span>${esc(core.ui[code].whatsapp)}</span></a>`;

// ---------------------------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------------------------
for (const code of LANGS) {
  const c = language(code);
  const ui = core.ui[code];
  const r = routeMap[code];
  const a = c.inteligente.assess;
  const H = core.home[code];
  const crumbHome = [ui.home, r.home];
  const orgNode = org(code);

  // 1. HOME ---------------------------------------------------------------------------------
  const offerLink = { review: r.review, web: r['svc-websites'], inquiries: r['svc-automation'], support: r['svc-support'] };
  const homeMain = `
    <section class="vs-hero">
      <div class="vs-wrap">
        <div class="vs-hero-meta">
          <span class="vs-mono vs-vermilion-text">${esc(H.eyebrow)}</span>
        </div>
        <div class="vs-hero-grid">
          <div class="vs-hero-copy">
            <h1 class="vs-display">${esc(H.h1)}</h1>
            <p class="vs-hero-body">${esc(H.sub)}</p>
            <div class="vs-actions">
              ${reviewPrimary(code)}
              <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(r.demos)}">${esc(H.demoCta)}</a>
            </div>
            <p class="vs-reassurance">${esc(H.reassurance)}</p>
          </div>
          ${flowDiagram(code)}
        </div>
      </div>
    </section>

    <section class="vs-section vs-section--tint" id="problems">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-text">${esc(H.problemsEyebrow)}</span>
        <h2>${esc(H.problemsTitle)}</h2>
        <p class="vs-lead">${esc(H.problemsLead)}</p>
        <ul class="vs-problem-list">
          ${H.problems.map((p) => `<li><h3>${esc(p.t)}</h3><p>${esc(p.d)} <a class="vs-inline-link" href="${esc(r[p.to])}">${esc(p.to.startsWith('guide-') ? ui.readGuide : ui.seePage)}<span class="vs-sr">: ${esc(p.t)}</span></a></p><p class="vs-problem-measure"><span class="vs-mono">${esc(H.problemsMeasure)}</span>${esc(p.m)}</p></li>`).join('')}
        </ul>
      </div>
    </section>

    <section class="vs-section" id="demos">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <span class="vs-mono vs-vermilion-text">${esc(H.demosEyebrow)}</span>
            <h2>${esc(H.demosTitle)}</h2>
            <p class="vs-lead">${esc(H.demosLead)}</p>
          </div>
          <a class="vs-text-cta" href="${esc(r.demos)}">${esc(H.demosAll)} ${arrowRight}</a>
        </div>
        <div class="vs-four-grid vs-svc-grid">
          ${H.demos.map((d) => `<a class="vs-way-card" href="${esc(r.demos)}#${esc(d.a)}"><h3>${esc(d.t)}</h3><p>${esc(d.d)}</p><span class="vs-mono vs-vermilion-text">${esc(demos[code].open)} →</span></a>`).join('')}
        </div>
      </div>
    </section>

    <section class="vs-section vs-section--tint" id="markets">
      <div class="vs-wrap">
        <h2>${esc(H.marketsTitle)}</h2>
        <div class="vs-market-grid">
          ${(code === 'es' ? [[r.peru, H.marketsPe], [r.us, H.marketsUs]] : [[r.us, H.marketsUs], [r.peru, H.marketsPe]])
            .map(([href, m]) => `<a class="vs-market-card" href="${esc(href)}">
            <span class="vs-mono vs-vermilion-text">${esc(m.k)}</span>
            <h3>${esc(m.t)}</h3>
            <p>${esc(m.d)}</p>
            <ul>${m.ul.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            <span class="vs-mono vs-vermilion-text">${esc(m.cta)} →</span>
          </a>`)
            .join('')}
        </div>
      </div>
    </section>

    <section class="vs-section" id="services">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <span class="vs-mono vs-vermilion-text">${esc(H.offersEyebrow)}</span>
            <h2>${esc(H.offersTitle)}</h2>
          </div>
          <a class="vs-text-cta" href="${esc(r.services)}">${esc(ui.allServices)} ${arrowRight}</a>
        </div>
        <div class="vs-four-grid">
          ${H.offers
            .map(
              (o, k) => `
            <a class="vs-way-card" href="${esc(offerLink[o.id])}">
              <span class="vs-mono vs-vermilion-text">0${k + 1}</span>
              <h3>${esc(o.t)}</h3>
              <p>${esc(o.d)}</p>
              <span class="vs-mono vs-vermilion-text">${esc(o.cta || ui.seePage)} →</span>
            </a>`
            )
            .join('')}
        </div>
      </div>
    </section>

    ${sprintCallout(code, true)}

    <section class="vs-dark-band">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-bright">${esc(H.principleEyebrow)}</span>
        <h2>${esc(H.principleTitle)}</h2>
        <p class="vs-dark-lead">${esc(H.principleLead)}</p>
        <ol class="vs-principle-grid">
          ${H.principles.map(([t, d], k) => `<li><span class="vs-mono vs-vermilion-bright">0${k + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}
        </ol>
        <p class="vs-dark-link"><a class="vs-link-light" href="${esc(r.work)}">${esc(H.projectsLine)} ${arrowRight}</a></p>
      </div>
    </section>

    <section class="vs-section vs-section--tint" id="guides">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <span class="vs-mono vs-vermilion-text">${esc(H.guidesEyebrow)}</span>
            <h2>${esc(H.guidesTitle)}</h2>
            <p class="vs-lead">${esc(H.guidesLead)}</p>
          </div>
          <a class="vs-text-cta" href="${esc(r.guides)}">${esc(H.moreGuides)} ${arrowRight}</a>
        </div>
        <div class="vs-four-grid vs-svc-grid">${guideOrder.slice(0, 3).map((id) => guideCard(code, id)).join('')}
        </div>
      </div>
    </section>`;

  save(
    (code === 'en' ? 'en/' : '') + 'index.html',
    layout({
      c, code, pageKey: 'home', title: H.metaTitle, description: H.metaDescription, mainHtml: homeMain,
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          { '@type': 'WebSite', '@id': `${site.origin}/#website`, url: site.origin, name: site.name, inLanguage: ['es-PE', 'en'], publisher: { '@id': orgId } },
        ],
      }),
    })
  );

  // 2. SERVICES OVERVIEW -------------------------------------------------------------------
  const SO = core.servicesOverview[code];
  const servicesMain = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: SO.h1, lead: SO.lead })}
    <section class="vs-section">
      <div class="vs-wrap">
        <div class="vs-ledger">
          ${SO.offers
            .map((o) => {
              const meta = offerMap.find((x) => x.id === o.id);
              const pageIds = o.pages || [];
              return `
          <article class="vs-offer-row" id="${esc(o.id)}">
            <span class="vs-mono vs-vermilion-text">${esc(o.n)}</span>
            <div>
              <h2 class="vs-offer-title">${esc(o.t)}</h2>
              <p class="vs-body-p">${esc(o.d)}</p>
              ${
                o.page
                  ? `<div class="vs-actions">${reviewPrimary(code, 'vs-btn vs-btn--black')}</div>`
                  : `<ul class="vs-offer-links">${meta.under
                      .map((id) => `<li><a href="${esc(r['svc-' + id])}"><strong>${esc(services[code][id].nav)}</strong><span>${esc(services[code][id].cardBody)}</span></a></li>`)
                      .join('')}</ul>`
              }
            </div>
          </article>`;
            })
            .join('')}
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(SO.sectorsTitle)}</h2>
          <p class="vs-small">${esc(SO.sectorsNote)}</p>
        </div>
        <div class="vs-sector-cols">
          <div><span class="vs-mono vs-vermilion-text">${esc(ui.peru)}</span><ul class="vs-limits-ul">${SO.sectorsPe.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
          <div><span class="vs-mono vs-vermilion-text">${esc(ui.us)}</span><ul class="vs-limits-ul">${SO.sectorsUs.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(SO.compareTitle)}</h2>
        ${table(SO.compare)}
      </div>
    </section>
    ${sprintCallout(code, true)}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(SO.howTitle)}</h2>
        <ol class="vs-four-grid vs-process-ol">
          ${SO.how.map((st, idx) => `<li class="vs-way-card"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><p>${esc(st)}</p></li>`).join('')}
        </ol>
        <p class="vs-small">${esc(SO.noPrices)}</p>
      </div>
    </section>
    ${guidesSection(code, ['whatsapp-api', 'quotes-pe', 'search'], true)}`;
  save(
    r.services.slice(1) + 'index.html',
    layout({
      c, code, pageKey: 'services', title: SO.slugTitle, description: SO.metaDescription, mainHtml: servicesMain,
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          breadcrumb(code, [crumbHome, [ui.services, r.services]]),
          {
            '@type': 'ItemList',
            name: SO.h1,
            itemListElement: serviceOrder.map((id, k) => ({ '@type': 'ListItem', position: k + 1, name: services[code][id].nav, url: site.origin + r['svc-' + id] })),
          },
        ],
      }),
    })
  );

  // 3. FREE REVIEW (assessment) ------------------------------------------------------------
  const RV = core.review[code];
  const firstGoal = a.goals[Object.keys(a.goals)[0]];
  const firstAud = a.audiences[Object.keys(a.audiences)[0]];
  const initialMsg = a.message.replace('{goal}', firstGoal.phrase).replace('{audience}', firstAud.phrase);
  const options = (obj) => Object.entries(obj).map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join('');
  const reviewMain = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: RV.h1, lead: RV.lead, eyebrow: '20 min · ' + (code === 'es' ? 'sin costo' : 'no cost') })}
    ${answerBlock(code, RV.answer)}
    <section class="vs-section vs-section--tint" id="prepare">
      <div class="vs-wrap">
        <h2>${esc(RV.toolTitle)}</h2>
        <p class="vs-lead">${esc(RV.toolSub)}</p>
        <form class="vs-brief-sheet" data-assess autocomplete="off">
          <div>
            <div class="vs-field">
              <label for="vs-goal">${esc(a.goalLabel)}</label>
              <select id="vs-goal" name="goal">${options(a.goals)}</select>
            </div>
            <div class="vs-field">
              <label for="vs-aud">${esc(a.audienceLabel)}</label>
              <select id="vs-aud" name="audience">${options(a.audiences)}</select>
            </div>
            <p class="vs-small">${esc(a.note)}</p>
          </div>
          <div class="vs-brief-right">
            <div class="result" role="status" aria-live="polite">
              <span class="vs-mono vs-vermilion-text">${esc(a.resultLabel)}</span>
              <h2>${esc(firstGoal.title)}</h2>
              <p>${esc(firstGoal.body)}</p>
              <span class="vs-mono">${esc(a.stepsLabel)}</span>
              <ol class="vs-brief-steps">${firstGoal.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
              <p class="fine">${esc(firstAud.note)}</p>
            </div>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion" data-send data-consult href="${esc(waUrl(initialMsg))}">${chatIcon}<span>${esc(a.send)}</span></a>
              <button class="vs-btn vs-btn--line" type="button" data-copy>${esc(a.copy)}</button>
              <a class="vs-btn vs-btn--line" data-consult href="${esc(emailLink)}">${esc(site.email)}</a>
            </div>
            <div class="vs-status" role="status" data-copied></div>
          </div>
        </form>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(RV.reviewTitle)}</h2>
          <ul class="vs-editorial-list">${RV.review.map(([t, d]) => `<li><strong>${esc(t)}.</strong> ${esc(d)}</li>`).join('')}</ul>
        </div>
        <div>
          <h2>${esc(RV.stepsTitle)}</h2>
          <ol class="vs-limits-ul vs-limits-ol">${RV.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(RV.getTitle)}</h2>
          <ul class="vs-limits-ul">${RV.get.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div>
          <span class="vs-mono vs-vermilion-text">${code === 'es' ? 'No incluye' : 'Not included'}</span>
          <ul class="vs-limits-ul">${RV.notGet.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(RV.sampleTitle)}</h2>
        <p class="vs-body-p">${esc(RV.sampleBody)}</p>
        <p><a class="vs-text-cta" href="${esc(r['guide-review-sample'])}">${esc(RV.sampleCta)} ${arrowRight}</a></p>
      </div>
    </section>
    ${faqBlock(ui.faq, RV.faq, true)}`;
  save(
    r.review.slice(1) + 'index.html',
    layout({
      c, code, pageKey: 'review', title: RV.metaTitle, description: RV.metaDescription, mainHtml: reviewMain, extraScripts: ['/assess.mjs'],
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          breadcrumb(code, [crumbHome, [RV.h1, r.review]]),
          {
            '@type': 'Service', '@id': `${site.origin + r.review}#service`, name: RV.h1, serviceType: RV.h1,
            description: RV.metaDescription, url: site.origin + r.review, provider: { '@id': orgId },
            areaServed: [{ '@type': 'Country', name: 'Peru' }, { '@type': 'Country', name: 'United States' }],
          },
          faqSchema(RV.faq),
        ],
      }),
    })
  );

  // 4. SERVICE PAGES -----------------------------------------------------------------------
  for (const id of serviceOrder) {
    const p = services[code][id];
    const key = 'svc-' + id;
    const canonical = site.origin + r[key];
    const sections = [p.problem, p.how, ...(p.extra || [])].filter(Boolean);
    const main = `
    ${subhero(code, {
      back: ui.backServices, backHref: r.services, h1: p.h1, lead: p.lead,
      extra: `<div class="vs-actions">${reviewPrimary(code)}${waButton(code, p.wa)}</div>`,
    })}
    ${answerBlock(code, p.answer)}
    ${sections.map((sec, idx) => sectionWrap(sec, idx)).join('')}
    <section class="vs-section${sections.length % 2 === 1 ? ' vs-section--tint' : ''}">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(ui.included)}</h2>
          <ul class="vs-limits-ul">${p.included.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div>
          <h2>${esc(ui.suitable)}</h2>
          <ul class="vs-limits-ul">${p.suitable.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="vs-section${sections.length % 2 === 1 ? '' : ' vs-section--tint'}">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(ui.examples)}</h2>
        <p class="vs-small">${esc(ui.examplesNote)}</p>
        <ul class="vs-editorial-list">
          ${p.examples.map(([name, text]) => `<li><strong>${esc(name)}.</strong> ${esc(text)}</li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="vs-section${sections.length % 2 === 1 ? ' vs-section--tint' : ''}">
      <div class="vs-wrap">
        <h2>${esc(ui.steps)}</h2>
        <ol class="vs-four-grid vs-process-ol">
          ${p.steps.map((st, idx) => `<li class="vs-way-card"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><p>${esc(st)}</p></li>`).join('')}
        </ol>
      </div>
    </section>
    ${faqBlock(ui.faq, p.faq, sections.length % 2 === 0)}
    <section class="vs-section${sections.length % 2 === 0 ? '' : ' vs-section--tint'}">
      <div class="vs-wrap">
        <h2>${esc(ui.related)}</h2>
        <div class="vs-four-grid vs-svc-grid">${p.related.map((rid) => svcCard(code, rid)).join('')}
        </div>
        ${
          p.guides && p.guides.length
            ? `<h2 class="vs-h2-gap">${esc(ui.relatedGuides)}</h2><div class="vs-four-grid vs-svc-grid">${p.guides.map((gid) => guideCard(code, gid)).join('')}</div>`
            : ''
        }
      </div>
    </section>`;
    save(
      r[key].slice(1) + 'index.html',
      layout({
        c, code, pageKey: key, title: p.metaTitle, description: p.metaDescription, mainHtml: main, service: id,
        schema: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Service', '@id': `${canonical}#service`, name: p.nav, serviceType: p.nav, description: p.metaDescription,
              url: canonical, provider: { '@id': orgId },
              areaServed: [{ '@type': 'Country', name: 'Peru' }, { '@type': 'Country', name: 'United States' }],
            },
            breadcrumb(code, [crumbHome, [ui.services, r.services], [p.nav, r[key]]]),
            faqSchema(p.faq),
          ],
        }),
      })
    );
  }

  // 5. MARKET PAGES ------------------------------------------------------------------------
  {
    const M = core.markets[code].peru;
    const sectorLink = (s) => (s.link === 'work' ? ` <a class="vs-text-cta" href="${esc(r.work)}">${esc(ui.projects)} →</a>` : '');
    const main = `
    ${subhero(code, {
      back: ui.back, backHref: r.home, h1: M.h1, lead: M.lead, eyebrow: M.eyebrow,
      extra: `<div class="vs-actions">${reviewPrimary(code)}${waButton(code, core.wa[code].pe)}</div>`,
    })}
    ${answerBlock(code, M.answer)}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(M.problemsTitle)}</h2>
        <ul class="vs-industry-list">${M.problems.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ul>
      </div>
    </section>
    ${demoCallout(code, M.demo, true)}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(M.sectorsTitle)}</h2>
        <p class="vs-small">${esc(M.sectorsNote)}</p>
        <ul class="vs-industry-list">${M.sectors.map((s) => `<li><strong>${esc(s.t)}</strong><span>${esc(s.p)}${sectorLink(s)}</span></li>`).join('')}</ul>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(M.lima.title)}</h2>
        <p class="vs-body-p">${esc(M.lima.body)}</p>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(M.aiTitle)}</h2>
        ${M.aiBody.map((t) => `<p class="vs-body-p">${esc(t)}</p>`).join('')}
        ${box({ label: code === 'es' ? 'Importante' : 'Important', p: [M.aiBox] })}
        <span class="vs-mono vs-vermilion-text">${esc(M.aiLinksLabel)}</span>
        <ul class="vs-limits-ul">${M.aiLinks.map(([label, href]) => `<li><a class="vs-text-cta" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${arrowUpRight}</a></li>`).join('')}</ul>
      </div>
    </section>
    ${sprintCallout(code, true)}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(M.servicesTitle)}</h2>
        <div class="vs-four-grid vs-svc-grid">${M.servicesList.map((sid) => svcCard(code, sid)).join('')}
        </div>
      </div>
    </section>
    ${guidesSection(code, ['whatsapp-api', 'quotes-pe', 'search'], true)}
    ${faqBlock(M.faqTitle, M.faq)}`;
    save(
      r.peru.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'peru', title: M.metaTitle, description: M.metaDescription, mainHtml: main, market: 'PE',
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, breadcrumb(code, [crumbHome, [ui.peru, r.peru]]), faqSchema(M.faq)] }),
      })
    );
  }
  {
    const M = core.markets[code].us;
    const main = `
    ${subhero(code, {
      back: ui.back, backHref: r.home, h1: M.h1, lead: M.lead, eyebrow: M.eyebrow,
      extra: `<div class="vs-actions">${reviewPrimary(code)}${waButton(code, core.wa[code].us)}</div>`,
    })}
    ${answerBlock(code, M.answer)}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(M.industriesTitle)}</h2>
        <ul class="vs-industry-list">${M.industries.map((s) => `<li><strong>${esc(s.t)}</strong><span>${esc(s.p)}</span></li>`).join('')}</ul>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(M.exampleTitle)}</h2>
        ${box({ label: ui.fictional, p: [M.exampleNote] })}
        <ol class="vs-four-grid vs-process-ol vs-example-steps">
          ${M.exampleSteps.map(([t, d], idx) => `<li class="vs-way-card${idx === 3 ? ' is-human' : ''}"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}
        </ol>
      </div>
    </section>
    ${demoCallout(code, M.demo)}
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(M.bilingualTitle)}</h2>
        <p class="vs-body-p">${esc(M.bilingualBody)}</p>
        <ul class="vs-limits-ul">${M.bilingualItems.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(M.agenciesTitle)}</h2>
          <p class="vs-body-p">${esc(M.agenciesBody)}</p>
        </div>
        <div>
          <h2>${esc(M.remoteTitle)}</h2>
          <ul class="vs-limits-ul">${M.remote.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(M.relatedTitle)}</h2>
        <p class="vs-body-p">${esc(M.relatedBody)}</p>
        <p><a class="vs-text-cta" href="${esc(r.work)}">${esc(ui.projects)} ${arrowRight}</a></p>
      </div>
    </section>
    ${sprintCallout(code)}
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(M.servicesTitle)}</h2>
        <div class="vs-four-grid vs-svc-grid">${M.servicesList.map((sid) => svcCard(code, sid)).join('')}
        </div>
      </div>
    </section>
    ${guidesSection(code, ['quotes-us', 'automation-checklist', 'search'])}
    ${faqBlock(M.faqTitle, M.faq, true)}`;
    save(
      r.us.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'us', title: M.metaTitle, description: M.metaDescription, mainHtml: main, market: 'US',
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, breadcrumb(code, [crumbHome, [ui.us, r.us]]), faqSchema(M.faq)] }),
      })
    );
  }

  // 5b. BUSINESS IMPROVEMENT SPRINT ---------------------------------------------------------
  {
    const S = sprint[code];
    const price = sprintLabel(code);
    const main = `
    ${subhero(code, { back: ui.backServices, backHref: r.services, h1: S.h1, lead: S.lead, eyebrow: S.eyebrow, extra: `<div class="vs-actions">${reviewPrimary(code)}<a class="vs-btn vs-btn--line vs-btn--lg" data-consult href="${esc(waUrl(S.wa))}">${chatIcon}<span>${esc(S.cta)}</span></a></div>` })}
    ${answerBlock(code, S.answer)}
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div><h2>${esc(S.includedTitle)}</h2><ul class="vs-limits-ul">${S.included.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <div><h2>${esc(S.notTitle)}</h2><ul class="vs-limits-ul">${S.not.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(S.examplesTitle)}</h2>
        <p class="vs-small">${esc(S.examplesNote)}</p>
        <ul class="vs-industry-list">${S.examples.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ul>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap">
        <h2>${esc(S.stepsTitle)}</h2>
        <ol class="vs-four-grid vs-process-ol">${S.steps.map((st, idx) => `<li class="vs-way-card"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><p>${esc(st)}</p></li>`).join('')}</ol>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-two-col">
        <div><h2>${esc(S.measureTitle)}</h2><p class="vs-body-p">${esc(S.measure)}</p></div>
        <div><h2>${esc(S.priceTitle)}</h2><p class="vs-body-p">${esc(price ? S.priceApproved.replace('{price}', () => price) : S.pricePending)}</p></div>
      </div>
    </section>
    ${faqBlock(ui.faq, S.faq)}
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(ui.related)}</h2>
        <div class="vs-four-grid vs-svc-grid">${['automation', 'visibility', 'consulting'].map((sid) => svcCard(code, sid)).join('')}</div>
      </div>
    </section>`;
    save(
      r.sprint.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'sprint', title: S.metaTitle, description: S.metaDescription, mainHtml: main, service: 'sprint',
        schema: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Service', '@id': `${site.origin + r.sprint}#service`, name: S.nav, serviceType: S.nav, description: S.metaDescription,
              url: site.origin + r.sprint, provider: { '@id': orgId }, areaServed: [{ '@type': 'Country', name: 'Peru' }, { '@type': 'Country', name: 'United States' }],
            },
            breadcrumb(code, [crumbHome, [ui.services, r.services], [S.nav, r.sprint]]),
            faqSchema(S.faq),
          ],
        }),
      })
    );
  }

  // 5c. INTERACTIVE DEMOS ------------------------------------------------------------------
  {
    const D = demos[code];
    const V = D.voice;
    const X = D.docs;
    const anchors = code === 'es' ? { voice: 'voz', docs: 'documentos' } : { voice: 'voice', docs: 'documents' };
    const head = (d, tag = '') => `<span class="vs-mono vs-vermilion-text">${esc(d.eyebrow)}</span><h2>${esc(d.title)}</h2><p class="vs-lead">${esc(d.lead)}</p>${tag}`;
    const choices = (name, legend, items) => `<fieldset class="vs-choices"><legend>${esc(legend)}</legend>${items.map((s, k) => `<label><input type="radio" name="${name}" value="${k}" autocomplete="off"${k ? '' : ' checked'}><span>${esc(s.label)}</span></label>`).join('')}</fieldset>`;
    const limits = (d) => `<div class="vs-demo-limits"><h3>${esc(d.limitsTitle)}</h3><ul class="vs-limits-ul">${d.limits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: D.h1, lead: D.lead, extra: `<div class="vs-box vs-box--fictional"><span class="vs-mono vs-vermilion-text">${esc(D.noticeLabel)}</span>${D.notice.map((t) => `<p>${esc(t)}</p>`).join('')}</div><noscript><p class="vs-body-p">${esc(D.noScript)}</p></noscript>` })}
    <section class="vs-section" id="${anchors.voice}" data-demo="voice">
      <div class="vs-wrap">
        ${head(V)}
        <div class="vs-demo">
          <div class="vs-demo-input">
            ${choices('voice-sample', V.step1, V.samples)}
            <label class="vs-demo-label" for="demo-transcript">${esc(V.transcriptLabel)}</label>
            <textarea id="demo-transcript" data-transcript rows="6" maxlength="1200" autocomplete="off" aria-describedby="demo-transcript-help">${esc(V.samples[0].text)}</textarea>
            <p class="vs-small" id="demo-transcript-help">${esc(V.transcriptHelp)}</p>
            <div class="vs-actions"><button class="vs-btn vs-btn--black" type="button" data-run disabled>${esc(V.run)}</button><button class="vs-btn vs-btn--line" type="button" data-listen hidden>${esc(V.listen)}</button></div>
            <p class="vs-status" role="alert" data-error></p>
          </div>
          <div class="vs-demo-result" data-result hidden>
            <h3 tabindex="-1" data-result-title>${esc(V.resultTitle)}</h3>
            <p data-none hidden>${esc(V.none)}</p>
            <div class="vs-table-wrap" tabindex="0" role="region" aria-label="${esc(V.resultTitle)}" data-table><table class="vs-table"><thead><tr>${V.tableHead.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody data-rows></tbody></table></div>
            <div class="vs-two-col"><div><h4>${esc(V.missingTitle)}</h4><ul class="vs-limits-ul" data-missing></ul></div><div><h4>${esc(V.questionsTitle)}</h4><ul class="vs-limits-ul" data-questions></ul></div></div>
            <h3 class="vs-demo-gap">${esc(V.draftTitle)}</h3>
            <label class="vs-demo-label" for="demo-draft">${esc(V.draftLabel)}</label>
            <textarea id="demo-draft" data-draft rows="14" autocomplete="off"></textarea>
            <label class="vs-approve"><input type="checkbox" data-approve autocomplete="off"><span>${esc(V.approve)}</span></label>
            <div class="vs-actions"><button class="vs-btn vs-btn--vermilion" type="button" data-copy disabled>${esc(V.copy)}</button></div>
            <p class="vs-status" role="status" data-status></p>
          </div>
          ${limits(V)}
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint" id="${anchors.docs}" data-demo="docs">
      <div class="vs-wrap">
        ${head(X)}
        <div class="vs-demo">
          ${choices('docs-sample', X.step1, X.scenarios)}
          <div class="vs-docs" data-docs>${renderDoc(X.scenarios[0].quote, 'quote', code, X.ui)}${renderDoc(X.scenarios[0].order, 'order', code, X.ui)}</div>
          <div class="vs-actions"><button class="vs-btn vs-btn--black" type="button" data-run disabled>${esc(X.run)}</button></div>
          <div class="vs-demo-result" data-result hidden>
            <h3 tabindex="-1" data-result-title>${esc(X.resultTitle)}</h3>
            <p class="vs-body-p" data-totals></p>
            <ol class="vs-findings" data-findings></ol>
            <p class="vs-status" role="status" data-status></p>
            <div class="vs-box" data-summary hidden><h3>${esc(X.summaryTitle)}</h3><p data-summary-text></p><ul data-summary-list></ul></div>
          </div>
          ${limits(X)}
        </div>
      </div>
    </section>
    <section class="vs-section" id="dental" data-demo="dental">
      <div class="vs-wrap">
        ${head(D.dental, `<div class="vs-actions"><a class="vs-btn vs-btn--black" href="${esc(r.dental)}demo/">${esc(D.dental.cta)}</a><a class="vs-btn vs-btn--line" href="${esc(r.dental)}">${esc(D.dental.more)}</a></div>`)}
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(D.next.title)}</h2>
        ${D.next.p.map((t) => `<p class="vs-body-p">${esc(t)}</p>`).join('')}
        <div class="vs-actions">${reviewPrimary(code, 'vs-btn vs-btn--black')}<a class="vs-btn vs-btn--line" href="${esc(r.sprint)}">${esc(D.next.sprint)}</a></div>
      </div>
    </section>
    ${faqBlock(ui.faq, D.faq)}
    <script type="application/json" id="demo-data">${JSON.stringify({ voice: V, docs: X }).replace(/</g, '\\u003c')}</script>`;
    save(
      r.demos.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'demos', title: D.metaTitle, description: D.metaDescription, mainHtml: main, extraScripts: ['/demos-js/page.mjs'],
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, breadcrumb(code, [crumbHome, [ui.demos, r.demos]]), faqSchema(D.faq)] }),
      })
    );
  }

  // 6. PROJECTS ----------------------------------------------------------------------------
  {
    const P = core.projects[code];
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: P.h1, lead: P.lead })}
    <section class="vs-dark-band">
      <div class="vs-wrap">
        <div class="vs-archive-list">
          ${P.items
            .map(
              (it, k) => `
          <article class="vs-archive-row" id="${esc(it.id)}">
            <div class="vs-archive-left">
              <span class="vs-mono vs-muted-light">0${k + 1}</span>
              <div>
                <span class="vs-pill-tag vs-pill-tag--${it.tag}">${esc(P.tags[it.tag])}</span>
                <h2 class="vs-archive-title">${esc(it.name)}</h2>
              </div>
            </div>
            <div class="vs-archive-right">
              <p>${esc(it.body)}</p>
              ${it.url ? `<a class="vs-link-light" href="${esc(site.projects[it.url])}" target="_blank" rel="noopener noreferrer">${esc(P.visit)} ${arrowUpRight}</a>` : ''}
              ${it.demo ? `<a class="vs-link-light" href="${esc(r.dental)}demo/">${esc(P.demoCta)} ${arrowRight}</a><a class="vs-link-light" href="${esc(r.dental)}">${esc(P.dentalCta)} ${arrowRight}</a>` : ''}
            </div>
          </article>`
            )
            .join('')}
        </div>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(P.notesTitle)}</h2>
          <ul class="vs-limits-ul">${P.notes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div>
          <h2>${esc(P.moreTitle)}</h2>
          <ul class="vs-limits-ul">
            <li><a class="vs-text-cta" href="${esc(r['guide-review-sample'])}">${esc(guides[code]['review-sample'].nav)} →</a></li>
            <li><a class="vs-text-cta" href="${esc(r.dental)}">${esc(P.dentalCta)} →</a></li>
            <li><a class="vs-text-cta" href="${esc(r.guides)}">${esc(H.moreGuides)} →</a></li>
          </ul>
        </div>
      </div>
    </section>`;
    save(
      r.work.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'work', title: P.metaTitle, description: P.metaDescription, mainHtml: main,
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, breadcrumb(code, [crumbHome, [ui.projects, r.work]])] }),
      })
    );
  }

  // 7. ABOUT -------------------------------------------------------------------------------
  {
    const A = core.about[code];
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: A.h1, lead: A.lead })}
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(A.whoTitle)}</h2>
          ${A.who.map((t) => `<p class="vs-body-p">${esc(t)}</p>`).join('')}
        </div>
        <div>
          <h2>${esc(A.processTitle)}</h2>
          <ol class="vs-principles">${A.process.map((t, k) => `<li><span class="vs-mono vs-vermilion-text">0${k + 1}</span><span>${esc(t)}</span></li>`).join('')}</ol>
        </div>
      </div>
    </section>
    <section class="vs-dark-band">
      <div class="vs-wrap">
        <h2>${esc(A.principlesTitle)}</h2>
        <ol class="vs-principle-grid">${A.principles.map((t, k) => `<li><span class="vs-mono vs-vermilion-bright">0${k + 1}</span><p>${esc(t)}</p></li>`).join('')}</ol>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(A.whereTitle)}</h2>
        <p class="vs-body-p">${esc(A.where)}</p>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${code === 'es' ? 'Dónde seguir leyendo' : 'Where to read next'}</h2>
        <ul class="vs-limits-ul">
          <li><a class="vs-text-cta" href="${esc(r.services)}">${esc(ui.allServices)} ${arrowRight}</a></li>
          <li><a class="vs-text-cta" href="${esc(r.guides)}">${esc(ui.guidesLabel)} ${arrowRight}</a></li>
          <li><a class="vs-text-cta" href="${esc(r.work)}">${esc(ui.projects)} ${arrowRight}</a></li>
        </ul>
      </div>
    </section>
    ${faqBlock(A.faqTitle, A.faq)}`;
    save(
      r.about.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'about', title: A.metaTitle, description: A.metaDescription, mainHtml: main,
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, { '@type': 'AboutPage', url: site.origin + r.about, about: { '@id': orgId } }, breadcrumb(code, [crumbHome, [ui.about, r.about]]), faqSchema(A.faq)] }),
      })
    );
  }

  // 8. CONTACT -----------------------------------------------------------------------------
  {
    const K = core.contact[code];
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: K.h1, lead: K.lead, extra: `<div class="vs-actions">${reviewPrimary(code)}</div>` })}
    <section class="vs-section">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(K.waTitle)}</h2>
          <p class="vs-body-p">${esc(K.waBody)}</p>
          <div class="vs-actions vs-actions--stack">
            <a class="vs-btn vs-btn--vermilion vs-btn--lg" data-consult href="${esc(waUrl(core.wa[code].pe))}">${chatIcon}<span>${esc(K.waPe)}</span></a>
            <a class="vs-btn vs-btn--vermilion vs-btn--lg" data-consult href="${esc(waUrl(core.wa[code].us))}">${chatIcon}<span>${esc(K.waUs)}</span></a>
          </div>
        </div>
        <dl class="vs-contact-list">
          <div><dt class="vs-mono vs-vermilion-text">${esc(K.emailTitle)}</dt><dd><a data-consult href="${esc(emailLink)}">${esc(site.email)}</a></dd></div>
          <div><dt class="vs-mono vs-vermilion-text">${esc(K.phoneTitle)}</dt><dd><a href="${esc(tel)}">${esc(site.phone)}</a></dd></div>
          <div><dt class="vs-mono vs-vermilion-text">${esc(K.locationTitle)}</dt><dd>${esc(K.location)}</dd></div>
          <div><dt class="vs-mono vs-vermilion-text">${esc(K.hoursTitle)}</dt><dd>${esc(K.hours)}</dd></div>
        </dl>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap vs-two-col">
        <div>
          <h2>${esc(K.firstTitle)}</h2>
          <ul class="vs-limits-ul">${K.first.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <p class="vs-small">${esc(K.avoid)}</p>
        </div>
        <div>
          <h2>${esc(K.nextTitle)}</h2>
          <ol class="vs-limits-ul vs-limits-ol">${K.next.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
          <p><a class="vs-text-cta" href="${esc(r.review)}">${esc(K.reviewCta)} ${arrowRight}</a></p>
        </div>
      </div>
    </section>`;
    save(
      r.contact.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'contact', title: K.metaTitle, description: K.metaDescription, mainHtml: main,
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [orgNode, { '@type': 'ContactPage', url: site.origin + r.contact, about: { '@id': orgId } }, breadcrumb(code, [crumbHome, [ui.contact, r.contact]])] }),
      })
    );
  }

  // 9. LEGAL -------------------------------------------------------------------------------
  for (const kind of ['privacy', 'terms']) {
    const L = core.legal[code][kind];
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: L.h1, lead: L.lead })}
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap vs-legal">
        <p class="vs-small">${esc(kind === 'privacy' ? ui.legalUpdated : ui.updated)}</p>
        ${L.sections.map((sec) => `<div class="vs-legal-block">${sectionBody(sec)}</div>`).join('')}
      </div>
    </section>`;
    save(
      r[kind].slice(1) + 'index.html',
      layout({
        c, code, pageKey: kind, title: L.metaTitle, description: L.metaDescription, mainHtml: main,
        schema: jsonLd({ '@context': 'https://schema.org', '@graph': [breadcrumb(code, [crumbHome, [L.h1, r[kind]]])] }),
      })
    );
  }

  // 10. GUIDES -----------------------------------------------------------------------------
  {
    const G = guides[code].index;
    const main = `
    ${subhero(code, { back: ui.back, backHref: r.home, h1: G.h1, lead: G.lead })}
    <section class="vs-section">
      <div class="vs-wrap">
        <h2 class="vs-sr">${esc(ui.guidesLabel)}</h2>
        <div class="vs-four-grid vs-svc-grid">${guideOrder.map((id) => guideCard(code, id)).join('')}
        </div>
        <p class="vs-small">${esc(G.note)}</p>
      </div>
    </section>`;
    save(
      r.guides.slice(1) + 'index.html',
      layout({
        c, code, pageKey: 'guides', title: G.metaTitle, description: G.metaDescription, mainHtml: main,
        schema: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            breadcrumb(code, [crumbHome, [ui.guides, r.guides]]),
            { '@type': 'ItemList', name: G.h1, itemListElement: guideOrder.map((id, k) => ({ '@type': 'ListItem', position: k + 1, name: guides[code][id].nav, url: site.origin + r['guide-' + id] })) },
          ],
        }),
      })
    );
  }
  for (const id of guideOrder) {
    const g = guides[code][id];
    const key = 'guide-' + id;
    const canonical = site.origin + r[key];
    const market = id === 'quotes-pe' ? 'PE' : id === 'quotes-us' ? 'US' : 'general';
    const main = `
    ${subhero(code, { back: ui.backGuides, backHref: r.guides, h1: g.h1, lead: g.lead, eyebrow: `${ui.guideBy} · ${ui.updated.replace(/^[^:]+: /, '')}` })}
    ${answerBlock(code, g.answer)}
    <article class="vs-article">
      ${g.sections.map((sec, idx) => sectionWrap(sec, idx)).join('')}
    </article>
    ${faqBlock(ui.faq, g.faq, g.sections.length % 2 === 0)}
    <section class="vs-section${g.sections.length % 2 === 0 ? '' : ' vs-section--tint'}">
      <div class="vs-wrap">
        <h2>${esc(ui.related)}</h2>
        <div class="vs-four-grid vs-svc-grid">${g.services.map((sid) => svcCard(code, sid)).join('')}
        </div>
        <h2 class="vs-h2-gap">${esc(ui.relatedGuides)}</h2>
        <div class="vs-four-grid vs-svc-grid">${g.guides.map((gid) => guideCard(code, gid)).join('')}
        </div>
      </div>
    </section>`;
    save(
      r[key].slice(1) + 'index.html',
      layout({
        c, code, pageKey: key, title: g.metaTitle, description: g.metaDescription, mainHtml: main, market,
        schema: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Article', '@id': `${canonical}#article`, headline: g.h1, description: g.metaDescription,
              inLanguage: code === 'es' ? 'es-PE' : 'en', datePublished: published, dateModified: published,
              author: { '@id': orgId }, publisher: { '@id': orgId }, mainEntityOfPage: canonical,
            },
            breadcrumb(code, [crumbHome, [ui.guides, r.guides], [g.nav, r[key]]]),
            faqSchema(g.faq),
          ],
        }),
      })
    );
  }
}

// 404 page (bilingual, never indexed). Vercel serves /404.html for unknown URLs.
{
  const c = language('es');
  const notFound = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <h1 class="vs-display-sm">No encontramos esa página / We could not find that page</h1>
        <p class="vs-lead">Puede que el enlace haya cambiado. Vuelve al inicio o solicita la revisión gratuita. / The link may have changed. Go back to the home page or request the free review.</p>
        <div class="vs-actions">
          <a class="vs-btn vs-btn--black vs-btn--lg" href="/">Inicio</a>
          <a class="vs-btn vs-btn--line vs-btn--lg" href="/en/">Home (English)</a>
          <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(routeMap.es.review)}">Revisión gratuita</a>
        </div>
      </div>
    </section>`;
  save('404.html', layout({ c, code: 'es', pageKey: 'home', title: 'Página no encontrada | Lima Systems', description: 'Página no encontrada.', mainHtml: notFound, robotsOverride: 'noindex, follow', bare: true }));
}

await import('./dental.mjs');
console.log(`Built Lima Systems website into ${out}/ (${LANGS.length * indexableKeys.length} indexable URLs in sitemap)`);
