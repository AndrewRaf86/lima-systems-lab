// Redesigned Dental Pages for v5-simple (zero AI-slop tropes):
// 1) /dental/ & /en/dental/ — Clean editorial proposal page for dental clinics in Lima.
// 2) /dental/demo/ & /en/dental/demo/ — Realistic modern clinical boutique demo (Brisa Clara Dental).
// Strictly reuses content/es.json, content/en.json, src/config/site.mjs, and directo/clinic.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { site, whatsapp, tel, emailLink, dentalPilot, clinicPreview as clinic } from '../src/config/site.mjs';
import { language } from '../src/demos.mjs';

const out = process.env.LIMA_OUT || 'dist/v5-simple';
const publish = process.env.LIMA_PUBLISH === '1';
const robots = publish ? 'index, follow, max-image-preview:large' : site.robots;

// Strict guard: fictional clinic must remain completely contactless and rating-free.
if (
  clinic.mode !== 'fictional' ||
  clinic.ratings !== null ||
  Object.values(clinic.contact).some(Boolean)
) {
  throw new Error('Demo clinic must stay fictional and contactless');
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const mark = `<svg aria-hidden="true" width="26" height="22" viewBox="0 0 44 36" fill="currentColor"><path d="M0 33 13 3h8L8 33zm12 0L25 3h8L20 33zm12 0 7-16h8l-4 9h9l-3 7Z"/></svg>`;
const chatIcon = `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7.5 7.2q.9-.9 1.9-.4l1.3 2.8-1 1.5q1.1 2.2 3.4 3.2l1.5-1.3 2.8 1.4q0 3.5-4.2 2.2-5.7-2-6.3-7.4z"/></svg>`;
const menuIcon = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
const checkIcon = `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const minusIcon = `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>`;

const preloadFont = (f) => `<link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`;
const siteFontPreload = ['instrument-serif-400.woff2', 'archivo-var.woff2', 'jakarta-var.woff2'].map(preloadFont).join(' ');
const demoFontPreload = ['newsreader.woff2', 'inter-var.woff2'].map(preloadFont).join(' ');

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const save = (routePath, html) => {
  const full = join(out, routePath, 'index.html');
  mkdirSync(full.replace(/\/[^/]+$/, ''), { recursive: true });
  writeFileSync(full, html);
};

for (const code of ['es', 'en']) {
  const c = language(code);
  const d = c.dental;
  const i = c.inteligente;
  const s = c.v5Simple;
  const home = site.paths[code];
  const landing = home + 'dental/';
  const demo = landing + 'demo/';
  const esLanding = '/dental/';
  const enLanding = '/en/dental/';
  const esDemo = '/dental/demo/';
  const enDemo = '/en/dental/demo/';

  if (!/cuesta|cost/i.test(d.asks[0][0])) {
    throw new Error('Dental cost question moved: update override');
  }
  const asks = d.asks.map(([q, a], k) => (k === 0 ? [q, i.dental.costAnswer] : [q, a]));

  const org = { '@type': 'Organization', name: site.name, url: site.origin };
  const landingSchema = jsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${site.origin}${landing}#service`,
        name: d.link,
        description: d.body,
        url: site.origin + landing,
        provider: org,
        areaServed: 'Lima, Peru',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: code === 'es' ? 'Inicio' : 'Home', item: site.origin + home },
          { '@type': 'ListItem', position: 2, name: d.link, item: site.origin + landing },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: asks.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  });

  const navLinks =
    code === 'es'
      ? [
          ['/servicios/', s.nav.services],
          ['/proyectos/', s.nav.work],
          ['/nosotros/', s.nav.about],
          ['/revision-gratuita/', 'Revisión gratuita'],
          ['/guias/', 'Guías'],
        ]
      : [
          ['/en/services/', s.nav.services],
          ['/en/work/', s.nav.work],
          ['/en/about/', s.nav.about],
          ['/en/free-review/', 'Free review'],
          ['/en/guides/', 'Guides'],
        ];

  const planCards = dentalPilot
    .map(({ id }, k) => {
      const [name, summary] = d.packages[k];
      const x = d.deliver[k];
      const featured = k === 1;
      return `
      <article class="vs-plan-card ${featured ? 'vs-plan-card--featured' : ''}" id="${esc(id)}">
        <div class="vs-plan-head">
          <div class="vs-plan-top-meta">
            <span class="vs-plan-quote-tag">${esc(i.dental.quote)}</span>
            <span class="vs-plan-time">${esc(x.time)}</span>
          </div>
          <h3>${esc(name)}</h3>
          <p class="vs-plan-summary">${esc(summary)}</p>
          <p class="vs-plan-who">${esc(x.who)}</p>
        </div>
        <div class="vs-plan-lists">
          <div class="vs-plan-block">
            <h4>${esc(d.includeLabel)}</h4>
            <ul class="vs-check-ul">
              ${x.yes.map((t) => `<li>${checkIcon}<span>${esc(t)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="vs-plan-block vs-plan-block--muted">
            <h4>${esc(d.excludeLabel)}</h4>
            <ul class="vs-minus-ul">
              ${x.no.map((t) => `<li>${minusIcon}<span>${esc(t)}</span></li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="vs-plan-foot">
          <a class="vs-btn ${featured ? 'vs-btn--vermilion' : 'vs-btn--black'} vs-btn--full" data-consult href="${esc(whatsapp(c, id))}">${chatIcon}<span>${esc(d.talk)}</span></a>
        </div>
      </article>`;
    })
    .join('');

  // 1) COMMERCIAL DENTAL LANDING PAGE (/dental/ & /en/dental/)
  const landingHtml = `<!doctype html>
<html lang="${esc(c.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(i.dentalTitle)}</title>
  <meta name="description" content="${esc(d.body)}">
  <meta name="robots" content="${esc(robots)}">
  <link rel="canonical" href="${esc(site.origin + landing)}">
  <link rel="alternate" hreflang="es-PE" href="${esc(site.origin + esLanding)}">
  <link rel="alternate" hreflang="en" href="${esc(site.origin + enLanding)}">
  <link rel="alternate" hreflang="x-default" href="${esc(site.origin + esLanding)}">
  <meta property="og:title" content="${esc(i.dentalTitle)}">
  <meta property="og:description" content="${esc(d.body)}">
  <meta property="og:url" content="${esc(site.origin + landing)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="${code === 'es' ? 'es_PE' : 'en_US'}">
  <meta property="og:image" content="${esc(site.origin)}/assets/dental-suite.webp">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(i.dentalTitle)}">
  <meta name="twitter:description" content="${esc(d.body)}">
  <meta name="twitter:image" content="${esc(site.origin)}/assets/dental-suite.webp">
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  ${siteFontPreload}
  <link rel="stylesheet" href="/site.css">
  ${landingSchema}
  <script type="module" src="/nav.mjs"></script>
  ${publish && process.env.LIMA_ANALYTICS !== '0' ? '<script type="module" src="/analytics.mjs"></script>' : ''}
</head>
<body id="top">
  <a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <header class="vs-header">
    <div class="vs-wrap vs-header-inner">
      <a class="vs-brand" href="${esc(home)}">${mark}<span>LIMA SYSTEMS</span></a>
      <nav id="vs-nav" class="vs-nav" aria-label="${esc(s.nav.services)}">
        ${navLinks.map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`).join('')}
        <a href="#contact">${esc(s.nav.contact)}</a>
      </nav>
      <div class="vs-header-right">
        <div class="vs-lang" role="group" aria-label="${esc(c.nav.language)}">
          <a href="${esc(esLanding)}" lang="es-PE" hreflang="es-PE" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enLanding)}" lang="en" hreflang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <a class="vs-btn vs-btn--vermilion vs-hide-sm" data-consult href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(s.nav.whatsapp)}</span></a>
        <button class="vs-menu-btn" type="button" id="toggle" aria-controls="vs-nav" aria-expanded="false" aria-label="${esc(c.nav.menu)}">${menuIcon}</button>
      </div>
    </div>
  </header>

  <main id="main">
    <section class="vs-dental-hero">
      <div class="vs-wrap">
        <div class="vs-hero-meta">
          <span class="vs-mono vs-vermilion-text">${esc(d.link)} · ${esc(s.footer.location)}</span>
          <a class="vs-back" href="${esc(home)}">← ${esc(i.dental.backHome)}</a>
        </div>

        <div class="vs-dental-hero-grid">
          <div class="vs-dental-hero-copy">
            <h1 class="vs-display-dental">${esc(d.title)}</h1>
            <p class="vs-hero-body">${esc(d.body)}</p>
            <p class="vs-dental-lead">${esc(d.lead)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" data-consult href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(d.free)}</span></a>
              <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(demo)}">${esc(d.demo)} →</a>
            </div>
            <p class="vs-dental-note">${esc(d.demoNote)}</p>
          </div>

          <figure class="vs-dental-hero-media">
            <img src="/assets/dental-suite.webp" srcset="/assets/dental-suite-700.webp 700w, /assets/dental-suite.webp 1152w" sizes="(min-width: 900px) 50vw, 100vw" alt="${esc(d.alt)}" width="1152" height="864" fetchpriority="high" decoding="async">
            <figcaption>${esc(d.aiPhoto)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <div class="vs-dental-two-col">
          <div>
            <h2>${esc(d.problemTitle)}</h2>
            <ol class="vs-editorial-list">
              ${d.problems.map((t) => `<li><span>${esc(t)}</span></li>`).join('')}
            </ol>
          </div>
          <div class="vs-scope-card">
            <h2>${esc(d.scope)}</h2>
            <p class="vs-body-p">${esc(d.intro)}</p>
            <ol class="vs-scope-ol">
              ${d.checks.map((q) => `<li>${esc(q)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </div>
    </section>

    <section class="vs-section" id="plans">
      <div class="vs-wrap">
        <div class="vs-head-row">
          <div>
            <h2>${esc(d.options)}</h2>
          </div>
          <a class="vs-text-cta" href="${esc(demo)}">${esc(d.demo)} →</a>
        </div>
        <div class="vs-plans-grid">${planCards}</div>
        <p class="vs-terms-note">${esc(i.dental.terms)}</p>
      </div>
    </section>

    <section class="vs-dark-band">
      <div class="vs-wrap">
        <h2>${esc(d.stepsTitle)}</h2>
        <ol class="vs-dental-steps">
          ${d.steps
            .map(
              ([title, body]) => `
            <li>
              <h3>${esc(title)}</h3>
              <p>${esc(body)}</p>
            </li>`
            )
            .join('')}
        </ol>
      </div>
    </section>

    <section class="vs-section vs-section--tint" id="quote">
      <div class="vs-wrap vs-dental-extras">
        <article class="vs-extra-box">
          <h2>${esc(d.quoteTitle)}</h2>
          <p class="vs-body-p">${esc(d.quoteBody)}</p>
          <div class="vs-actions">
            <a class="vs-btn vs-btn--black" data-consult href="${esc(whatsapp(c, 'quoteDental'))}">${chatIcon}<span>${esc(d.quoteCta)}</span></a>
          </div>
        </article>

        <article class="vs-extra-box">
          <h2>${esc(d.support.title)}</h2>
          <p class="vs-body-p">${esc(i.dental.supportBody)}</p>
          <div class="vs-actions">
            <a class="vs-btn vs-btn--line" data-consult href="${esc(whatsapp(c, 'supportDental'))}">${chatIcon}<span>${esc(d.support.cta)}</span></a>
          </div>
        </article>
      </div>
    </section>

    <section class="vs-section">
      <div class="vs-wrap vs-dental-limits-faq">
        <div>
          <h2>${esc(d.limitsTitle)}</h2>
          <ul class="vs-limits-ul">
            ${d.limits.map((t) => `<li>${esc(t)}</li>`).join('')}
          </ul>
        </div>
        <div id="faq">
          <h2>${esc(d.asksTitle)}</h2>
          <div class="vs-faq-list">
            ${asks
              .map(
                ([q, ans]) =>
                  `<details class="vs-faq-item"><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="vs-section">
      <div class="vs-wrap vs-faq-wrap">
        <h2>${code === 'es' ? 'Servicios relacionados' : 'Related services'}</h2>
        <ul class="vs-limits-ul">
          <li><a class="vs-text-cta" href="${esc(code === 'es' ? '/servicios/paginas-web/' : '/en/services/websites/')}">${code === 'es' ? 'Páginas web para negocios' : 'Websites for businesses'} →</a></li>
          <li><a class="vs-text-cta" href="${esc(code === 'es' ? '/servicios/automatizacion/' : '/en/services/automation/')}">${code === 'es' ? 'Consultas por WhatsApp y seguimiento de cotizaciones' : 'WhatsApp inquiries and quote follow-up'} →</a></li>
          <li><a class="vs-text-cta" href="${esc(code === 'es' ? '/revision-gratuita/' : '/en/free-review/')}">${code === 'es' ? 'Solicita tu revisión gratuita' : 'Request your free review'} →</a></li>
        </ul>
      </div>
    </section>

    <section class="vs-closing" id="contact">
      <div class="vs-wrap">
        <h2 class="vs-closing-display">${esc(d.finalTitle)}</h2>
        <div class="vs-closing-grid">
          <div>
            <p class="vs-dark-lead">${esc(d.finalBody)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" data-consult href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(d.free)}</span></a>
              <a class="vs-btn vs-btn--outline-light vs-btn--lg" href="${esc(demo)}">${esc(d.demo)} →</a>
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
        <a class="vs-brand vs-brand--light" href="${esc(home)}">${mark}<span>LIMA SYSTEMS</span></a>
        <div class="vs-footer-links">
          <a href="${esc(home)}">← ${esc(i.dental.backHome)}</a>
          <a href="${esc(demo)}">${esc(d.demo)}</a>
          <a href="${esc(code === 'es' ? '/privacidad/' : '/en/privacy/')}">${esc(code === 'es' ? 'Privacidad' : 'Privacy')}</a>
          <a href="${esc(code === 'es' ? '/terminos/' : '/en/terms/')}">${esc(code === 'es' ? 'Términos' : 'Terms')}</a>
        </div>
      </div>
      <div class="vs-footer-bottom">
        <span>${esc(site.name)} · ${esc(s.footer.location)}</span>
        <details class="vs-privacy">
          <summary>${esc(c.nav.privacy)}</summary>
          <div>${c.inteligente.privacy.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        </details>
      </div>
    </div>
  </footer>
</body>
</html>`;

  save(landing.slice(1), landingHtml);

  // 2) FICTIONAL CLINIC DEMO (/dental/demo/ & /en/dental/demo/)
  // Clean clinical architectural design — ZERO SaaS numbering, ZERO rounded card clichés,
  // full-bleed daylight photography, spotless responsive header, strictly contactless & fictional.
  const select = (name, label, values) =>
    `<label class="bc-field"><span>${esc(label)}</span><select name="${esc(name)}">${values
      .map((v) => `<option>${esc(v)}</option>`)
      .join('')}</select></label>`;

  const demoHtml = `<!doctype html>
<html lang="${esc(c.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(clinic.name)} | ${esc(d.demoLabel)}</title>
  <meta name="description" content="${esc(d.privacy)}">
  <meta name="robots" content="${esc(site.robots)}">
  <meta property="og:title" content="${esc(clinic.name)} | ${esc(d.demoLabel)}">
  <meta property="og:description" content="${esc(d.privacy)}">
  <meta property="og:url" content="${esc(site.origin + demo)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="${code === 'es' ? 'es_PE' : 'en_US'}">
  <link rel="canonical" href="${esc(site.origin + demo)}">
  <link rel="alternate" hreflang="es-PE" href="${esc(site.origin + esDemo)}">
  <link rel="alternate" hreflang="en" href="${esc(site.origin + enDemo)}">
  <link rel="alternate" hreflang="x-default" href="${esc(site.origin + esDemo)}">
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  ${demoFontPreload}
  <link rel="stylesheet" href="/demo.css">
  <script type="module" src="/nav.mjs"></script>
  <script type="module" src="/clinic.mjs"></script>
</head>
<body id="top">
  <a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <aside class="notice" aria-label="${esc(d.demoLabel)}">${esc(d.demoLabel)}</aside>

  <header class="bc-header">
    <div class="bc-wrap bc-header-inner">
      <a class="bc-brand" href="#top">${esc(clinic.name)}</a>
      <nav id="vs-nav" class="bc-nav" aria-label="${esc(d.servicesTitle)}">
        <a href="#services">${esc(d.servicesTitle)}</a>
        <a href="#how">${esc(d.howTitle)}</a>
        <a href="#faq">${esc(d.faq)}</a>
        <a href="${esc(landing)}">← ${esc(d.returnText)}</a>
      </nav>
      <div class="bc-header-right">
        <div class="bc-lang" role="group" aria-label="${esc(c.nav.language)}">
          <a href="${esc(esDemo)}" lang="es" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enDemo)}" lang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <button class="bc-menu-btn" type="button" id="toggle" aria-controls="vs-nav" aria-expanded="false" aria-label="${esc(c.nav.menu)}">${menuIcon}</button>
      </div>
    </div>
  </header>

  <main id="main">
    <section class="bc-hero">
      <div class="bc-hero-panel">
        <div class="bc-hero-copy">
          <p class="bc-place">${esc(d.where)} ${esc(clinic.district)}, Lima</p>
          <h1>${esc(d.demoTitle)}</h1>
          <p class="bc-hero-body">${esc(d.demoBody)}</p>
          <div class="bc-hero-actions">
            <a class="bc-btn bc-btn--solid" href="#request">${esc(d.choose)}</a>
            <a class="bc-link-underline" href="#services">${esc(d.servicesTitle)}</a>
          </div>
          <dl class="bc-fact-row">
            <div><dt>${esc(d.placeTitle)}</dt><dd>${esc(clinic.district)}, Lima</dd></div>
            <div><dt>${esc(d.time)}</dt><dd>${esc(d.times.join(' / '))}</dd></div>
          </dl>
        </div>
      </div>
      <figure class="bc-hero-bleed">
        <img src="/assets/dental-suite.webp" srcset="/assets/dental-suite-700.webp 700w, /assets/dental-suite.webp 1152w" sizes="(min-width: 900px) 50vw, 100vw" alt="${esc(d.clinicAlt)}" width="1152" height="864" fetchpriority="high" decoding="async">
        <figcaption class="bc-photo-note">${esc(d.aiPhoto)}</figcaption>
      </figure>
    </section>

    <section class="bc-section" id="services">
      <div class="bc-wrap bc-split-layout">
        <div class="bc-split-sticky">
          <h2>${esc(d.servicesTitle)}</h2>
          <p class="bc-muted-lead">${esc(d.demoBody)}</p>
        </div>
        <ul class="bc-ruled-list">
          ${d.serviceList
            .map(
              ([title, body]) => `
            <li>
              <h3>${esc(title)}</h3>
              <p>${esc(body)}</p>
            </li>`
            )
            .join('')}
        </ul>
      </div>
    </section>

    <section class="bc-band-dark" id="request">
      <div class="bc-wrap bc-request-layout">
        <div class="bc-request-copy">
          <h2>${esc(d.choose)}</h2>
          <p>${esc(d.privacy)}</p>
        </div>
        <form class="bc-slip">
          ${select('visit', d.visit, d.visits)}
          ${select('time', d.time, d.times)}
          <button type="button" id="check" class="bc-btn bc-btn--solid bc-btn--full">${esc(d.check)}</button>
          <div id="preview" class="bc-preview" hidden>
            <h3>${esc(d.preview)}</h3>
            <p aria-live="polite"></p>
            <button id="copy" type="button" class="bc-btn bc-btn--outline">${esc(d.copy)}</button>
            <div role="status" class="bc-status"></div>
          </div>
        </form>
      </div>
    </section>

    <section class="bc-section bc-section--tint" id="how">
      <div class="bc-wrap">
        <h2>${esc(d.howTitle)}</h2>
        <ol class="bc-steps-ruled">
          ${d.how
            .map(
              ([title, body]) => `
            <li>
              <h3>${esc(title)}</h3>
              <p>${esc(body)}</p>
            </li>`
            )
            .join('')}
        </ol>
      </div>
    </section>

    <section class="bc-section">
      <div class="bc-wrap">
        <div class="bc-details-grid">
          ${[
            [d.placeTitle, d.placeBody],
            [d.teamTitle, d.teamBody],
            [d.reviewsTitle, d.reviewsBody],
            [d.contactTitle, d.contactBody],
          ]
            .map(([t, x]) => `<article class="bc-detail-col"><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`)
            .join('')}
        </div>
      </div>
    </section>

    <section class="bc-section bc-section--tint" id="faq">
      <div class="bc-wrap bc-split-layout">
        <div class="bc-split-sticky">
          <h2>${esc(d.faq)}</h2>
        </div>
        <div class="bc-faq-list">
          ${d.faqs
            .map(([q, a]) => `<details class="bc-faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
            .join('')}
        </div>
      </div>
    </section>

    <section class="bc-return">
      <div class="bc-wrap bc-return-inner">
        <p>${esc(d.fictionalFoot)}</p>
        <a class="bc-btn bc-btn--outline" href="${esc(landing)}">← ${esc(d.returnText)}</a>
      </div>
    </section>
  </main>

  <footer class="bc-footer">
    <div class="bc-wrap bc-footer-inner">
      <span>${esc(clinic.name)} · ${esc(d.demoLabel)}</span>
      <span class="bc-privacy-note">${esc(i.privacy[0])}</span>
      <a href="${esc(landing)}">← ${esc(d.returnText)}</a>
    </div>
  </footer>
</body>
</html>`;

  save(demo.slice(1), demoHtml);
}

console.log(`Built clean editorial dental & Brisa Clara demo pages into ${out}/`);
