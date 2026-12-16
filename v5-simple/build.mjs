// Version 05 Simple — Bold Editorial Look, Simple Progressive-Disclosure Site for Lima Businesses.
// Reuses the repo's shared src/config/site.mjs, src/demos.mjs, content/es.json & content/en.json.
// LIMA_OUT sets the output folder (default: dist/v5-simple). LIMA_PUBLISH=1 makes non-demo pages indexable.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { site, whatsapp, tel, emailLink, digits, wa, clinicPreview } from '../src/config/site.mjs';
import { language } from '../src/demos.mjs';

const out = process.env.LIMA_OUT || 'dist/v5-simple';
const publish = process.env.LIMA_PUBLISH === '1';
const robots = publish ? 'index, follow, max-image-preview:large' : site.robots;
// Cookieless Vercel Web Analytics stays off until it is enabled in the Vercel dashboard.
// Build with LIMA_ANALYTICS=1 to add the script and the contact-click events (v5-simple/analytics.mjs).
const analytics = process.env.LIMA_ANALYTICS === '1';
const ogImage = '/assets/og-lima-systems.jpg';
const orgId = `${site.origin}/#organization`;
const svcIds = ['consulting', 'training', 'automation', 'websites', 'software', 'visibility'];
const seoCopy = Object.fromEntries(
  ['es', 'en'].map((code) => [code, JSON.parse(readFileSync(`content/${code}.json`, 'utf8')).v5Simple.seo])
);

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

mkdirSync(join(out, 'assets'), { recursive: true });
mkdirSync(join(out, 'src/config'), { recursive: true });
mkdirSync(join(out, 'content'), { recursive: true });

// Assets & scripts (reuse existing repo photos + editorial Miraflores/dental visuals + shared demos/assess/clinic)
for (const f of [
  'team-workspace.webp',
  'proof-dreamglade.webp',
  'proof-dreamglade-700.webp',
  'miraflores-coast.webp',
  'miraflores-coast-800.webp',
  'dental-suite.webp',
  'dental-suite-700.webp',
  'og-lima-systems.jpg',
]) {
  cpSync(`v5-simple/assets/${f}`, join(out, 'assets', f));
}
cpSync('v5-simple/assets/fonts', join(out, 'assets/fonts'), { recursive: true });
cpSync('v5-simple/site.css', join(out, 'site.css'));
cpSync('v5-simple/demo.css', join(out, 'demo.css'));
cpSync('v5-simple/nav.mjs', join(out, 'nav.mjs'));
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
for (const code of ['es', 'en']) {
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

save(
  'assets/mark.svg',
  mark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#B82A14')
);

// Production serves the favicon at /mark.svg today; keep that URL alive after migration.
save('mark.svg', mark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#B82A14'));

const routeMap = {
  es: {
    home: '/',
    services: '/servicios/',
    work: '/proyectos/',
    about: '/nosotros/',
    tools: '/herramientas/',
    dental: '/dental/',
    ...Object.fromEntries(svcIds.map((id) => [`svc-${id}`, `/${seoCopy.es.pages[id].slug}`])),
  },
  en: {
    home: '/en/',
    services: '/en/services/',
    work: '/en/work/',
    about: '/en/about/',
    tools: '/en/tools/',
    dental: '/en/dental/',
    ...Object.fromEntries(svcIds.map((id) => [`svc-${id}`, `/${seoCopy.en.pages[id].slug}`])),
  },
};

const indexableKeys = ['home', 'services', 'work', 'about', 'tools', 'dental', ...svcIds.map((id) => `svc-${id}`)];
const allIndexable = ['es', 'en'].flatMap((code) => indexableKeys.map((k) => routeMap[code][k]));

const sitemapEntry = (key, code) => {
  const es = site.origin + routeMap.es[key];
  const en = site.origin + routeMap.en[key];
  return `<url><loc>${site.origin + routeMap[code][key]}</loc><xhtml:link rel="alternate" hreflang="es-PE" href="${es}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${es}"/></url>`;
};
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${['es', 'en']
  .flatMap((code) => indexableKeys.map((k) => sitemapEntry(k, code)))
  .join('')}</urlset>`;

if (publish) {
  // OAI-SearchBot (ChatGPT search) is named on purpose so the intent is visible in audits.
  save(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`
  );
  save('sitemap.xml', sitemapXml);
} else {
  save('robots.txt', 'User-agent: *\nDisallow: /\n');
  save('sitemap.xml', sitemapXml);
}

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

function layout({ c, code, pageKey, title, description, mainHtml, extraScripts = [], schema = '', robotsOverride = '', bare = false }) {
  const s = c.v5Simple;
  const r = routeMap[code];
  const esPath = routeMap.es[pageKey];
  const enPath = routeMap.en[pageKey];
  const currentPath = r[pageKey];
  const canonical = site.origin + currentPath;
  const navItems = [
    ['services', r.services, s.nav.services],
    ['work', r.work, s.nav.work],
    ['about', r.about, s.nav.about],
    ['tools', r.tools, s.nav.tools],
  ];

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
  <meta property="og:image" content="${esc(site.origin + ogImage)}">
  <meta property="og:image:width" content="1344">
  <meta property="og:image:height" content="756">
  <meta property="og:image:alt" content="${esc(s.hero.photoAlt)}">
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
  ${extraScripts.map((src) => `<script type="module" src="${esc(src)}"></script>`).join('')}
</head>
<body id="top">
  <a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <header class="vs-header">
    <div class="vs-wrap vs-header-inner">
      <a class="vs-brand" href="${esc(r.home)}">${mark}<span>LIMA SYSTEMS</span></a>
      <nav id="vs-nav" class="vs-nav" aria-label="${esc(s.nav.services)}">
        ${navItems
          .map(
            ([key, href, label]) => {
              const current = pageKey === key ? 'page' : key === 'services' && pageKey.startsWith('svc-') ? 'true' : '';
              return `<a href="${esc(href)}" ${current ? `aria-current="${current}"` : ''}>${esc(label)}</a>`;
            }
          )
          .join('')}
        <a href="#contact">${esc(s.nav.contact)}</a>
      </nav>
      <div class="vs-header-right">
        <div class="vs-lang" role="group" aria-label="${esc(c.nav.language)}">
          <a href="${esc(esPath)}" lang="es" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enPath)}" lang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <a class="vs-btn vs-btn--vermilion vs-hide-sm" href="${esc(whatsapp(c, 'general'))}">${chatIcon}<span>${esc(s.nav.whatsapp)}</span></a>
        <button class="vs-menu-btn" type="button" id="toggle" aria-controls="vs-nav" aria-expanded="false" aria-label="${esc(c.nav.menu)}">${menuIcon}</button>
      </div>
    </div>
  </header>

  <main id="main">
    ${mainHtml}

    <section class="vs-closing" id="contact">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-bright">${esc(s.closing.eyebrow)}</span>
        <h2 class="vs-closing-display">${esc(s.closing.title)}</h2>
        <div class="vs-closing-grid">
          <div>
            <p class="vs-dark-lead">${esc(s.closing.body)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" href="${esc(whatsapp(c, 'general'))}">${chatIcon}<span>${esc(c.contact.whatsapp)}</span></a>
              <a class="vs-btn vs-btn--outline-light vs-btn--lg" href="${esc(emailLink)}">${esc(site.email)}</a>
            </div>
          </div>
          <div class="vs-closing-meta">
            <div><span class="vs-mono vs-muted-light">${esc(s.footer.callLabel)}</span><a href="${esc(tel)}">${esc(site.phone)}</a></div>
            <div><span class="vs-mono vs-muted-light">${esc(s.footer.emailLabel)}</span><a href="${esc(emailLink)}">${esc(site.email)}</a></div>
            <div><span class="vs-mono vs-muted-light">${esc(s.footer.locationLabel)}</span><p>${esc(s.footer.location)}</p></div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="vs-footer">
    <div class="vs-wrap vs-footer-inner">
      <div class="vs-footer-top">
        <a class="vs-brand vs-brand--light" href="${esc(r.home)}">${mark}<span>LIMA SYSTEMS</span></a>
        <div class="vs-footer-links">
          <a href="${esc(r.services)}">${esc(s.nav.services)}</a>
          <a href="${esc(r.work)}">${esc(s.nav.work)}</a>
          <a href="${esc(r.about)}">${esc(s.nav.about)}</a>
          <a href="${esc(r.tools)}">${esc(s.nav.tools)}</a>
        </div>
      </div>
      <nav class="vs-footer-svc" aria-label="${esc(seoCopy[code].index.footerLabel)}">
        ${svcIds.map((id) => `<a href="${esc(r['svc-' + id])}">${esc(seoCopy[code].pages[id].nav)}</a>`).join('')}
      </nav>
      <div class="vs-footer-bottom">
        <span>${esc(site.name)} · ${esc(s.footer.location)} · <span data-lima-clock>PET</span></span>
        <details class="vs-privacy">
          <summary>${esc(c.nav.privacy)}</summary>
          <div>${c.inteligente.privacy.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        </details>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

const svcCard = (code, id, numberIndex) => {
  const p = seoCopy[code].pages[id];
  return `
            <a class="vs-way-card" href="${esc(routeMap[code]['svc-' + id])}">
              ${numberIndex === undefined ? '' : `<span class="vs-mono vs-vermilion-text">0${numberIndex + 1}</span>`}
              <h3>${esc(p.nav)}</h3>
              <p>${esc(p.cardBody)}</p>
              <span class="vs-mono vs-vermilion-text">${esc(seoCopy[code].index.readMore)} →</span>
            </a>`;
};
const svcIndexSection = (code, r, seo, tint) => `
    <section class="vs-section${tint ? ' vs-section--tint' : ''}" id="guides">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-text">${esc(seo.index.eyebrow)}</span>
        <h2>${esc(seo.index.title)}</h2>
        <p class="vs-lead">${esc(seo.index.intro)}</p>
        <div class="vs-four-grid vs-svc-grid">${svcIds.map((id, k) => svcCard(code, id, k)).join('')}
        </div>
      </div>
    </section>`;

for (const code of ['es', 'en']) {
  const c = language(code);
  const s = c.v5Simple;
  const i = c.inteligente;
  const w = i.work;
  const a = i.assess;
  const r = routeMap[code];
  const seo = seoCopy[code];

  const org = {
    '@type': 'Organization',
    '@id': orgId,
    name: site.name,
    url: site.origin,
    telephone: site.phone,
    email: site.email,
    description: s.metaDescription,
    areaServed: 'Peru',
    knowsLanguage: ['es-PE', 'en'],
  };

  // 1. SIMPLE HOMEPAGE
  const homeMain = `
    <section class="vs-hero">
      <div class="vs-wrap">
        <div class="vs-hero-meta">
          <span class="vs-mono vs-vermilion-text">${esc(s.hero.eyebrow)}</span>
          <a class="vs-mono vs-top-phone" href="${esc(tel)}">${esc(site.phone)}</a>
        </div>
        <h1 class="vs-display">${esc(s.hero.title)}</h1>
        <div class="vs-hero-lower">
          <div class="vs-hero-copy">
            <p class="vs-hero-body">${esc(s.hero.subtitle)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--black vs-btn--lg" href="${esc(whatsapp(c, 'general'))}">${chatIcon}<span>${esc(s.hero.primaryCta)}</span></a>
              <a class="vs-btn vs-btn--line vs-btn--lg" href="#services">${esc(s.hero.secondaryCta)}</a>
            </div>
            <p class="vs-reassurance">${esc(s.hero.reassurance)}</p>
          </div>
          <figure class="vs-hero-photo">
            <img src="/assets/miraflores-coast.webp" srcset="/assets/miraflores-coast-800.webp 800w, /assets/miraflores-coast.webp 1344w" sizes="(min-width: 900px) 50vw, 100vw" alt="${esc(s.hero.photoAlt)}" width="1344" height="756" fetchpriority="high" decoding="async">
            <figcaption>${esc(s.hero.photoCaption)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="vs-section vs-section--tint" id="services">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <span class="vs-mono vs-vermilion-text">${esc(s.fourWays.eyebrow)}</span>
            <h2>${esc(s.fourWays.title)}</h2>
          </div>
          <a class="vs-text-cta" href="${esc(r.services)}">${esc(s.fourWays.moreCta)} ${arrowRight}</a>
        </div>
        <div class="vs-four-grid">
          ${s.fourWays.cards
            .map(
              (card, k) => `
            <a class="vs-way-card" href="${esc(r.services)}#cat-${esc(s.categories[k].id)}">
              <span class="vs-mono vs-vermilion-text">${esc(card.num)}</span>
              <h3>${esc(card.title)}</h3>
              <p>${esc(card.body)}</p>
            </a>`
            )
            .join('')}
        </div>
      </div>
    </section>

    ${svcIndexSection(code, r, seo, false)}

    <section class="vs-dark-band">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <span class="vs-mono vs-vermilion-bright">${esc(s.proof.eyebrow)}</span>
            <h2>${esc(s.proof.title)}</h2>
          </div>
          <a class="vs-link-light" href="${esc(r.work)}">${esc(s.proof.moreCta)} ${arrowRight}</a>
        </div>

        <article class="vs-feature-spread">
          <div class="vs-feature-media">
            <img src="/assets/proof-dreamglade.webp" srcset="/assets/proof-dreamglade-700.webp 700w, /assets/proof-dreamglade.webp 1200w" sizes="(min-width: 900px) 50vw, 100vw" alt="${esc(w.dreamglade.name)}" loading="lazy" width="1200" height="658" decoding="async">
          </div>
          <div class="vs-feature-copy">
            <span class="vs-pill-tag vs-pill-tag--live">${esc(w.tags.live)}</span>
            <h3>${esc(w.dreamglade.name)}</h3>
            <p>${esc(w.dreamglade.body)}</p>
            <a class="vs-link-light" href="${esc(site.projects.dreamglade)}" target="_blank" rel="noopener noreferrer">${esc(w.visit)} ${arrowUpRight}</a>
          </div>
        </article>

        <div class="vs-proof-mini">
          <article class="vs-proof-row">
            <div>
              <span class="vs-pill-tag vs-pill-tag--live">${esc(w.tags.live)}</span>
              <h3>${esc(w.atlas.name)}</h3>
            </div>
            <p>${esc(w.atlas.body)}</p>
            <a class="vs-link-light" href="${esc(site.projects.atlas)}" target="_blank" rel="noopener noreferrer">${esc(w.visit)} ${arrowUpRight}</a>
          </article>
          <article class="vs-proof-row">
            <div>
              <span class="vs-pill-tag vs-pill-tag--internal">${esc(w.tags.internal)}</span>
              <h3>${esc(w.rigging.name)}</h3>
            </div>
            <p>${esc(w.rigging.body)}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="vs-section">
      <div class="vs-wrap vs-founder-grid">
        <figure class="vs-founder-photo">
          <img src="/assets/team-workspace.webp" alt="${esc(s.founder.photoAlt)}" loading="lazy" width="605" height="756" decoding="async">
          <figcaption>${esc(s.hero.photoCaption)}</figcaption>
        </figure>
        <div>
          <span class="vs-mono vs-vermilion-text">${esc(s.founder.eyebrow)}</span>
          <h2>${esc(s.founder.title)}</h2>
          <p class="vs-lead">${esc(s.founder.body)}</p>
          <div class="vs-founder-links">
            <a class="vs-btn vs-btn--line" href="${esc(r.about)}">${esc(s.founder.aboutCta)} ${arrowRight}</a>
            <a class="vs-text-cta" href="${esc(r.tools)}">${esc(s.founder.toolCta)} ${arrowRight}</a>
          </div>
        </div>
      </div>
    </section>`;

  save(
    (code === 'en' ? 'en/' : '') + 'index.html',
    layout({
      c,
      code,
      pageKey: 'home',
      title: s.metaTitle,
      description: s.metaDescription,
      mainHtml: homeMain,
      schema: jsonLd({ '@context': 'https://schema.org', '@graph': [org] }),
    })
  );

  // 2. SERVICES SUBPAGE (all verified services from content/*.json)
  const catPages = { web: ['websites', 'visibility'], whatsapp: ['automation'], ia: ['consulting', 'training'], software: ['software'] };
  const servicesMain = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <a class="vs-back" href="${esc(r.home)}">← ${esc(s.nav.backHome)}</a>
        <h1 class="vs-display-sm">${esc(s.subpages.servicesTitle)}</h1>
        <p class="vs-lead">${esc(s.subpages.servicesSubtitle)}</p>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap">
        <div class="vs-ledger">
          ${s.categories
            .map(
              (cat) => `
            <details class="vs-ledger-row" id="cat-${esc(cat.id)}" open>
              <summary>
                <span class="vs-mono vs-vermilion-text">${esc(cat.num)}</span>
                <h2 class="vs-ledger-title">${esc(cat.title)}</h2>
              </summary>
              <div class="vs-ledger-body">
                <div class="vs-ledger-intro">
                  <p>${esc(cat.body)}</p>
                  <p class="vs-ledger-example"><strong>${esc(i.exampleLabel)}:</strong> ${esc(cat.example)}</p>
                  <a class="vs-btn vs-btn--black" href="${esc(whatsapp(c, cat.intent))}">${chatIcon}<span>${esc(cat.cta)}</span></a>
                  <p class="vs-small">${(catPages[cat.id] || [])
                    .map((id) => `<a class="vs-text-cta" href="${esc(r['svc-' + id])}">${esc(seo.pages[id].nav)} →</a>`)
                    .join(' ')}</p>
                </div>
                <ul class="vs-ledger-items">
                  ${cat.items
                    .map(([g, k]) => i.services[g].items[k])
                    .map(([name, detail]) => `<li><strong>${esc(name)}</strong><span>${esc(detail)}</span></li>`)
                    .join('')}
                </ul>
              </div>
            </details>`
            )
            .join('')}
        </div>
      </div>
    </section>
    ${svcIndexSection(code, r, seo, true)}
    <section class="vs-section" id="industries">
      <div class="vs-wrap">
        <h2>${esc(i.industriesTitle)}</h2>
        <p class="vs-lead">${esc(i.industriesIntro)}</p>
        <ul class="vs-industry-list">
          ${i.industries.map(([name, text]) => `<li><strong>${esc(name)}</strong><span>${esc(text)}</span></li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="vs-section vs-section--tint vs-audit">
      <div class="vs-wrap vs-audit-grid">
        <div>
          <span class="vs-mono vs-vermilion-text">${esc(i.services[5].items[0][0])}</span>
          <h2>${esc(s.audit.title)}</h2>
          <p class="vs-lead">${esc(s.audit.body)}</p>
        </div>
        <a class="vs-btn vs-btn--vermilion vs-btn--lg" href="${esc(whatsapp(c, 'diagnostic'))}">${chatIcon}<span>${esc(s.audit.cta)}</span></a>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(i.pricing.title)}</h2>
        <p class="vs-lead">${esc(i.pricing.intro)}</p>
        <ol class="vs-four-grid vs-process-ol">
          ${i.pricing.steps
            .map(
              (st, idx) =>
                `<li class="vs-way-card"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><p>${esc(st)}</p></li>`
            )
            .join('')}
        </ol>
      </div>
    </section>`;

  save(
    r.services.slice(1) + 'index.html',
    layout({
      c,
      code,
      pageKey: 'services',
      title: s.subpages.servicesMetaTitle,
      description: s.subpages.servicesMetaDescription,
      mainHtml: servicesMain,
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          org,
          ...i.services.flatMap((svc) =>
            svc.items.map(([name, description]) => ({ '@type': 'Service', name, description, provider: org }))
          ),
        ],
      }),
    })
  );

  // 3. PROJECTS SUBPAGE (ONLY the 4 approved projects — zero JARVIS, zero Pulse)
  const workMain = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <a class="vs-back" href="${esc(r.home)}">← ${esc(s.nav.backHome)}</a>
        <h1 class="vs-display-sm">${esc(s.subpages.workTitle)}</h1>
        <p class="vs-lead">${esc(s.subpages.workSubtitle)}</p>
      </div>
    </section>
    <section class="vs-dark-band">
      <div class="vs-wrap">
        <article class="vs-feature-spread">
          <div class="vs-feature-media">
            <img src="/assets/proof-dreamglade.webp" srcset="/assets/proof-dreamglade-700.webp 700w, /assets/proof-dreamglade.webp 1200w" sizes="(min-width: 900px) 50vw, 100vw" alt="${esc(w.dreamglade.name)}" width="1200" height="658" decoding="async">
          </div>
          <div class="vs-feature-copy">
            <span class="vs-pill-tag vs-pill-tag--live">${esc(w.tags.live)}</span>
            <h2>${esc(w.dreamglade.name)}</h2>
            <p>${esc(w.dreamglade.body)}</p>
            <a class="vs-link-light" href="${esc(site.projects.dreamglade)}" target="_blank" rel="noopener noreferrer">${esc(w.visit)} ${arrowUpRight}</a>
          </div>
        </article>

        <div class="vs-archive-list">
          <article class="vs-archive-row">
            <div class="vs-archive-left">
              <span class="vs-mono vs-muted-light">02</span>
              <div>
                <span class="vs-pill-tag vs-pill-tag--live">${esc(w.tags.live)}</span>
                <h3>${esc(w.atlas.name)}</h3>
              </div>
            </div>
            <div class="vs-archive-right">
              <p>${esc(w.atlas.body)}</p>
              <a class="vs-link-light" href="${esc(site.projects.atlas)}" target="_blank" rel="noopener noreferrer">${esc(w.visit)} ${arrowUpRight}</a>
            </div>
          </article>

          <article class="vs-archive-row">
            <div class="vs-archive-left">
              <span class="vs-mono vs-muted-light">03</span>
              <div>
                <span class="vs-pill-tag vs-pill-tag--internal">${esc(w.tags.internal)}</span>
                <h3>${esc(w.rigging.name)}</h3>
              </div>
            </div>
            <div class="vs-archive-right">
              <p>${esc(w.rigging.body)}</p>
            </div>
          </article>

          <article class="vs-archive-row">
            <div class="vs-archive-left">
              <span class="vs-mono vs-muted-light">04</span>
              <div>
                <span class="vs-pill-tag vs-pill-tag--demo">${esc(w.tags.demo)}</span>
                <h3>${esc(w.demo.name)}</h3>
              </div>
            </div>
            <div class="vs-archive-right">
              <p>${esc(w.demo.body)}</p>
              <a class="vs-link-light" href="${esc(r.dental)}demo/">${esc(w.demo.visit)} ${arrowRight}</a>
              <a class="vs-link-light" href="${esc(r.dental)}">${esc(w.demo.resource)} ${arrowRight}</a>
            </div>
          </article>
        </div>
      </div>
    </section>`;

  save(
    r.work.slice(1) + 'index.html',
    layout({
      c,
      code,
      pageKey: 'work',
      title: s.subpages.workMetaTitle,
      description: s.subpages.workSubtitle,
      mainHtml: workMain,
    })
  );

  // 4. ABOUT, PROCESS & FAQ SUBPAGE
  const aboutMain = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <a class="vs-back" href="${esc(r.home)}">← ${esc(s.nav.backHome)}</a>
        <h1 class="vs-display-sm">${esc(s.subpages.aboutTitle)}</h1>
        <p class="vs-lead">${esc(s.subpages.aboutSubtitle)}</p>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-founder-grid">
        <figure class="vs-founder-photo">
          <img src="/assets/team-workspace.webp" alt="${esc(s.founder.photoAlt)}" width="605" height="756" decoding="async">
          <figcaption>${esc(s.hero.photoCaption)}</figcaption>
        </figure>
        <div>
          <h2>${esc(i.about.title)}</h2>
          <p class="vs-body-p">${esc(i.about.body)}</p>
          <p class="vs-body-p">${esc(i.about.principles)}</p>
          <ol class="vs-principles">
            ${i.about.process
              .map((p, idx) => `<li><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><span>${esc(p)}</span></li>`)
              .join('')}
          </ol>
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint" id="faq">
      <div class="vs-wrap vs-faq-wrap">
        <span class="vs-mono vs-vermilion-text">${esc(c.nav.faq)}</span>
        <h2>${esc(c.nav.faq)}</h2>
        <div class="vs-faq-list">
          ${i.faq
            .map(([q, ans], k) => `<details class="vs-faq-item"><summary>${esc(q)}</summary><p>${esc(k === 1 ? s.faqStart : ans)}</p></details>`)
            .join('')}
        </div>
      </div>
    </section>`;

  save(
    r.about.slice(1) + 'index.html',
    layout({
      c,
      code,
      pageKey: 'about',
      title: s.subpages.aboutMetaTitle,
      description: s.subpages.aboutSubtitle,
      mainHtml: aboutMain,
      schema: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          org,
          {
            '@type': 'FAQPage',
            mainEntity: i.faq.map(([q, text], k) => ({
              '@type': 'Question',
              name: q,
              acceptedAnswer: { '@type': 'Answer', text: k === 1 ? s.faqStart : text },
            })),
          },
        ],
      }),
    })
  );

  // 5. QUICK ASSESSMENT SUBPAGE (reuses repo's exact inteligente/assess.mjs!)
  const firstGoal = a.goals[Object.keys(a.goals)[0]];
  const firstAud = a.audiences[Object.keys(a.audiences)[0]];
  const initialMsg = a.message.replace('{goal}', firstGoal.phrase).replace('{audience}', firstAud.phrase);
  const options = (obj) =>
    Object.entries(obj)
      .map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`)
      .join('');

  const toolsMain = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <a class="vs-back" href="${esc(r.home)}">← ${esc(s.nav.backHome)}</a>
        <h1 class="vs-display-sm">${esc(s.subpages.toolsTitle)}</h1>
        <p class="vs-lead">${esc(s.subpages.toolsSubtitle)}</p>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <form class="vs-brief-sheet" data-assess autocomplete="off">
          <div>
            <span class="vs-mono vs-vermilion-text">${esc(s.subpages.toolsTitle)}</span>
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
              <a class="vs-btn vs-btn--vermilion" data-send href="${esc(wa + '?text=' + encodeURIComponent(initialMsg))}">${chatIcon}<span>${esc(a.send)}</span></a>
              <button class="vs-btn vs-btn--line" type="button" data-copy>${esc(a.copy)}</button>
            </div>
            <div class="vs-status" role="status" data-copied></div>
          </div>
        </form>
      </div>
    </section>`;

  save(
    r.tools.slice(1) + 'index.html',
    layout({
      c,
      code,
      pageKey: 'tools',
      title: s.subpages.toolsMetaTitle,
      description: s.subpages.toolsSubtitle,
      mainHtml: toolsMain,
      extraScripts: ['/assess.mjs'],
    })
  );

  // 7. SERVICE-INTENT PAGES (one per distinct search need; copy lives in content/*.json -> v5Simple.seo)
  svcIds.forEach((id) => {
    const p = seo.pages[id];
    const key = `svc-${id}`;
    const canonical = site.origin + r[key];
    const blocks = p.sections
      .map(
        (sec, idx) => `
    <section class="vs-section${idx % 2 === 1 ? ' vs-section--tint' : ''}">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(sec.h2)}</h2>
        ${sec.p.map((text) => `<p class="vs-body-p">${esc(text)}</p>`).join('')}
        ${sec.ul && sec.ul.length ? `<ul class="vs-limits-ul">${sec.ul.map((text) => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}
        ${
          sec.links && sec.links.length
            ? `<ul class="vs-limits-ul">${sec.links
                .map(
                  ([label, href]) =>
                    `<li><a class="vs-text-cta" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${arrowUpRight}</a></li>`
                )
                .join('')}</ul>`
            : ''
        }
      </div>
    </section>`
      )
      .join('');
    const main = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <a class="vs-back" href="${esc(r.services)}">← ${esc(seo.index.back)}</a>
        <h1 class="vs-display-sm">${esc(p.h1)}</h1>
        <p class="vs-lead">${esc(p.lead)}</p>
        <div class="vs-actions">
          <a class="vs-btn vs-btn--black vs-btn--lg" href="${esc(whatsapp(c, p.intent))}">${chatIcon}<span>${esc(p.cta)}</span></a>
          <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(emailLink)}">${esc(seo.index.emailCta)}</a>
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint" id="answer">
      <div class="vs-wrap vs-faq-wrap">
        <span class="vs-mono vs-vermilion-text">${esc(seo.index.answerLabel)}</span>
        <p class="vs-lead">${esc(p.answer)}</p>
      </div>
    </section>
    ${blocks}
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(p.examplesTitle)}</h2>
        <p class="vs-small">${esc(seo.index.examplesNote)}</p>
        <ul class="vs-editorial-list">
          ${p.examples.map(([name, text]) => `<li><strong>${esc(name)}.</strong> ${esc(text)}</li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(seo.index.stepsTitle)}</h2>
        <ol class="vs-four-grid vs-process-ol">
          ${p.steps
            .map(
              (st, idx) =>
                `<li class="vs-way-card"><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><p>${esc(st)}</p></li>`
            )
            .join('')}
        </ol>
      </div>
    </section>
    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${esc(seo.index.faqTitle)}</h2>
        <div class="vs-faq-list">
          ${p.faq.map(([q, ans]) => `<details class="vs-faq-item"><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}
        </div>
      </div>
    </section>
    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <h2>${esc(seo.index.relatedTitle)}</h2>
        <div class="vs-four-grid">${p.related.map((rid) => svcCard(code, rid)).join('')}
        </div>
      </div>
    </section>`;

    save(
      r[key].slice(1) + 'index.html',
      layout({
        c,
        code,
        pageKey: key,
        title: p.metaTitle,
        description: p.metaDescription,
        mainHtml: main,
        schema: jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            org,
            {
              '@type': 'Service',
              '@id': `${canonical}#service`,
              name: p.nav,
              serviceType: p.nav,
              description: p.metaDescription,
              url: canonical,
              provider: { '@id': orgId },
              areaServed: [
                { '@type': 'City', name: 'Lima' },
                { '@type': 'Country', name: 'Peru' },
              ],
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: s.nav.backHome, item: site.origin + r.home },
                { '@type': 'ListItem', position: 2, name: s.nav.services, item: site.origin + r.services },
                { '@type': 'ListItem', position: 3, name: p.nav, item: canonical },
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: p.faq.map(([q, text]) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text },
              })),
            },
          ],
        }),
      })
    );
  });
}

// 404 page (bilingual, never indexed). Vercel serves /404.html for unknown URLs.
{
  const c = language('es');
  const notFound = `
    <section class="vs-subhero">
      <div class="vs-wrap">
        <h1 class="vs-display-sm">No encontramos esa página / We could not find that page</h1>
        <p class="vs-lead">Puede que el enlace haya cambiado. Vuelve al inicio o escríbenos por WhatsApp. / The link may have changed. Go back to the home page or message us on WhatsApp.</p>
        <div class="vs-actions">
          <a class="vs-btn vs-btn--black vs-btn--lg" href="/">Inicio</a>
          <a class="vs-btn vs-btn--line vs-btn--lg" href="/en/">Home (English)</a>
          <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(whatsapp(c, 'general'))}">${chatIcon}<span>WhatsApp</span></a>
        </div>
      </div>
    </section>`;
  save(
    '404.html',
    layout({
      c,
      code: 'es',
      pageKey: 'home',
      title: 'Página no encontrada | Lima Systems',
      description: 'Página no encontrada.',
      mainHtml: notFound,
      robotsOverride: 'noindex, follow',
      bare: true,
    })
  );
}

await import('./dental.mjs');
console.log(`Built Lima Systems v5-simple (+ redesigned dental pages) into ${out}/`);
