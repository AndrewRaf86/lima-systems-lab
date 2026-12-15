// Redesigned Dental Pages for v5-simple:
// 1) /dental/ & /en/dental/ — Editorial commercial proposal page for dental clinics in Lima.
// 2) /dental/demo/ & /en/dental/demo/ — Boutique fictional clinic demo (Brisa Clara Dental).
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

const mark = `<svg aria-hidden="true" width="28" height="24" viewBox="0 0 44 36" fill="currentColor"><path d="M0 33 13 3h8L8 33zm12 0L25 3h8L20 33zm12 0 7-16h8l-4 9h9l-3 7Z"/></svg>`;
const chatIcon = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7.5 7.2q.9-.9 1.9-.4l1.3 2.8-1 1.5q1.1 2.2 3.4 3.2l1.5-1.3 2.8 1.4q0 3.5-4.2 2.2-5.7-2-6.3-7.4z"/></svg>`;
const menuIcon = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`;
const arrowRight = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 5 7 7-7 7"/></svg>`;
const checkIcon = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const minusIcon = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>`;

const FONTS =
  'https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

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
        name: d.link,
        description: d.body,
        provider: org,
        areaServed: 'Lima, Peru',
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
          ['/herramientas/', s.nav.tools],
        ]
      : [
          ['/en/services/', s.nav.services],
          ['/en/work/', s.nav.work],
          ['/en/about/', s.nav.about],
          ['/en/tools/', s.nav.tools],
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
            <span class="vs-mono ${featured ? 'vs-vermilion-bright' : 'vs-vermilion-text'}">0${k + 1}</span>
            <span class="vs-plan-time">${esc(x.time)}</span>
          </div>
          <h3>${esc(name)}</h3>
          <p class="vs-plan-quote">${esc(i.dental.quote)}</p>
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
          <a class="vs-btn ${featured ? 'vs-btn--vermilion' : 'vs-btn--black'} vs-btn--full" href="${esc(whatsapp(c, id))}">${chatIcon}<span>${esc(d.talk)}</span></a>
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
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${esc(FONTS)}">
  <link rel="stylesheet" href="/site.css">
  ${landingSchema}
  <script type="module" src="/nav.mjs"></script>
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
          <a href="${esc(esLanding)}" lang="es" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enLanding)}" lang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <a class="vs-btn vs-btn--vermilion vs-hide-sm" href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(s.nav.whatsapp)}</span></a>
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
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(d.free)}</span></a>
              <a class="vs-btn vs-btn--line vs-btn--lg" href="${esc(demo)}">${esc(d.demo)} ${arrowRight}</a>
            </div>
            <p class="vs-dental-note">${esc(d.demoNote)}</p>
          </div>

          <figure class="vs-dental-hero-media">
            <img src="/assets/dental-suite.jpg" alt="${esc(d.alt)}" width="1200" height="900">
          </figure>
        </div>
      </div>
    </section>

    <section class="vs-section vs-section--tint">
      <div class="vs-wrap">
        <div class="vs-dental-two-col">
          <div>
            <span class="vs-mono vs-vermilion-text">01</span>
            <h2>${esc(d.problemTitle)}</h2>
            <ol class="vs-editorial-list">
              ${d.problems
                .map((t, idx) => `<li><span class="vs-mono vs-vermilion-text">0${idx + 1}</span><span>${esc(t)}</span></li>`)
                .join('')}
            </ol>
          </div>
          <div class="vs-scope-card">
            <span class="vs-mono vs-vermilion-text">02</span>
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
            <span class="vs-mono vs-vermilion-text">03 / ${esc(i.dental.quote)}</span>
            <h2>${esc(d.options)}</h2>
          </div>
          <a class="vs-text-cta" href="${esc(demo)}">${esc(d.demo)} ${arrowRight}</a>
        </div>
        <div class="vs-plans-grid">${planCards}</div>
        <p class="vs-terms-note">${esc(i.dental.terms)}</p>
      </div>
    </section>

    <section class="vs-dark-band">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-bright">04</span>
        <h2>${esc(d.stepsTitle)}</h2>
        <ol class="vs-dental-steps">
          ${d.steps
            .map(
              ([title, body], idx) => `
            <li>
              <span class="vs-mono vs-vermilion-bright">0${idx + 1}</span>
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
          <span class="vs-mono vs-vermilion-text">${esc(i.dental.quote)}</span>
          <h2>${esc(d.quoteTitle)}</h2>
          <p class="vs-body-p">${esc(d.quoteBody)}</p>
          <div class="vs-actions">
            <a class="vs-btn vs-btn--black" href="${esc(whatsapp(c, 'quoteDental'))}">${chatIcon}<span>${esc(d.quoteCta)}</span></a>
          </div>
        </article>

        <article class="vs-extra-box">
          <span class="vs-mono vs-vermilion-text">${esc(i.dental.quote)}</span>
          <h2>${esc(d.support.title)}</h2>
          <p class="vs-body-p">${esc(i.dental.supportBody)}</p>
          <div class="vs-actions">
            <a class="vs-btn vs-btn--line" href="${esc(whatsapp(c, 'supportDental'))}">${chatIcon}<span>${esc(d.support.cta)}</span></a>
          </div>
        </article>
      </div>
    </section>

    <section class="vs-section">
      <div class="vs-wrap vs-dental-limits-faq">
        <div>
          <span class="vs-mono vs-vermilion-text">05</span>
          <h2>${esc(d.limitsTitle)}</h2>
          <ul class="vs-limits-ul">
            ${d.limits.map((t) => `<li>${esc(t)}</li>`).join('')}
          </ul>
        </div>
        <div id="faq">
          <span class="vs-mono vs-vermilion-text">06</span>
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

    <section class="vs-closing" id="contact">
      <div class="vs-wrap">
        <span class="vs-mono vs-vermilion-bright">${esc(d.link)}</span>
        <h2 class="vs-closing-display">${esc(d.finalTitle)}</h2>
        <div class="vs-closing-grid">
          <div>
            <p class="vs-dark-lead">${esc(d.finalBody)}</p>
            <div class="vs-actions">
              <a class="vs-btn vs-btn--vermilion vs-btn--lg" href="${esc(whatsapp(c, 'freeDental'))}">${chatIcon}<span>${esc(d.free)}</span></a>
              <a class="vs-btn vs-btn--outline-light vs-btn--lg" href="${esc(demo)}">${esc(d.demo)} ${arrowRight}</a>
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
  // Calm boutique dental clinic showcase — strictly fictional, contactless, noindex, no ratings, no external links.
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
  <link rel="canonical" href="${esc(site.origin + demo)}">
  <link rel="alternate" hreflang="es-PE" href="${esc(site.origin + esDemo)}">
  <link rel="alternate" hreflang="en" href="${esc(site.origin + enDemo)}">
  <link rel="alternate" hreflang="x-default" href="${esc(site.origin + esDemo)}">
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${esc(FONTS)}">
  <link rel="stylesheet" href="/demo.css">
  <script type="module" src="/clinic.mjs"></script>
</head>
<body id="top">
  <a class="skip-link" href="#main">${esc(c.nav.skip)}</a>
  <div class="notice">${esc(d.demoLabel)}</div>

  <header class="bc-header">
    <div class="bc-wrap bc-header-inner">
      <a class="bc-brand" href="#top">
        <span class="bc-dot" aria-hidden="true"></span>
        <span>${esc(clinic.name)}</span>
      </a>
      <nav class="bc-nav" aria-label="${esc(d.servicesTitle)}">
        <a href="#services">${esc(d.servicesTitle)}</a>
        <a href="#request">${esc(d.choose)}</a>
        <a href="#faq">${esc(d.faq)}</a>
      </nav>
      <div class="bc-header-right">
        <div class="bc-lang" role="group" aria-label="${esc(c.nav.language)}">
          <a href="${esc(esDemo)}" lang="es" ${code === 'es' ? 'aria-current="page"' : ''}>ES</a>
          <a href="${esc(enDemo)}" lang="en" ${code === 'en' ? 'aria-current="page"' : ''}>EN</a>
        </div>
        <a class="bc-btn bc-btn--primary bc-hide-sm" href="#request">${esc(d.choose)}</a>
      </div>
    </div>
  </header>

  <main id="main">
    <section class="bc-hero">
      <div class="bc-wrap bc-hero-grid">
        <div class="bc-hero-copy">
          <span class="bc-eyebrow">${esc(clinic.name)} · ${esc(d.where)} ${esc(clinic.district)}</span>
          <h1>${esc(d.demoTitle)}</h1>
          <p class="bc-hero-body">${esc(d.demoBody)}</p>
          <div class="bc-actions">
            <a class="bc-btn bc-btn--primary bc-btn--lg" href="#request">${esc(d.choose)} ↓</a>
            <a class="bc-btn bc-btn--ghost bc-btn--lg" href="#services">${esc(d.servicesTitle)}</a>
          </div>
        </div>
        <figure class="bc-hero-photo">
          <img src="/assets/brisa-clara-lounge.jpg" alt="${esc(d.clinicAlt)}" width="1200" height="900">
        </figure>
      </div>
    </section>

    <section class="bc-section bc-section--sand" id="services">
      <div class="bc-wrap">
        <span class="bc-eyebrow">01</span>
        <h2>${esc(d.servicesTitle)}</h2>
        <div class="bc-cards-grid">
          ${d.serviceList
            .map(
              ([title, body], idx) => `
            <article class="bc-card">
              <span class="bc-num">0${idx + 1}</span>
              <h3>${esc(title)}</h3>
              <p>${esc(body)}</p>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="bc-section" id="request">
      <div class="bc-wrap bc-request-grid">
        <div>
          <span class="bc-eyebrow">02</span>
          <h2>${esc(d.choose)}</h2>
          <p class="bc-lead">${esc(d.privacy)}</p>
        </div>
        <form class="bc-form">
          ${select('visit', d.visit, d.visits)}
          ${select('time', d.time, d.times)}
          <button type="button" id="check" class="bc-btn bc-btn--primary bc-btn--lg bc-btn--full">${esc(d.check)}</button>
          <div id="preview" class="bc-preview" hidden>
            <h3>${esc(d.preview)}</h3>
            <p aria-live="polite"></p>
            <button id="copy" type="button" class="bc-btn bc-btn--ghost">${esc(d.copy)}</button>
            <div role="status" class="bc-status"></div>
          </div>
        </form>
      </div>
    </section>

    <section class="bc-section bc-section--sage">
      <div class="bc-wrap">
        <span class="bc-eyebrow">03</span>
        <h2>${esc(d.howTitle)}</h2>
        <ol class="bc-steps-grid">
          ${d.how
            .map(
              ([title, body], idx) => `
            <li>
              <span class="bc-step-num">0${idx + 1}</span>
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
        <div class="bc-info-grid">
          ${[
            [d.placeTitle, d.placeBody],
            [d.teamTitle, d.teamBody],
            [d.reviewsTitle, d.reviewsBody],
            [d.contactTitle, d.contactBody],
          ]
            .map(([t, x]) => `<article class="bc-info-card"><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`)
            .join('')}
        </div>
      </div>
    </section>

    <section class="bc-section bc-section--sand" id="faq">
      <div class="bc-wrap bc-faq-wrap">
        <span class="bc-eyebrow">04</span>
        <h2>${esc(d.faq)}</h2>
        <div class="bc-faq-list">
          ${d.faqs
            .map(([q, a]) => `<details class="bc-faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
            .join('')}
        </div>
      </div>
    </section>

    <section class="bc-return-band">
      <div class="bc-wrap bc-return-inner">
        <p>${esc(d.fictionalFoot)}</p>
        <a class="bc-btn bc-btn--light bc-btn--lg" href="${esc(landing)}">← ${esc(d.returnText)}</a>
      </div>
    </section>
  </main>

  <footer class="bc-footer">
    <div class="bc-wrap bc-footer-inner">
      <span>${esc(clinic.name)} · ${esc(d.demoLabel)}</span>
      <a href="${esc(landing)}">← ${esc(d.returnText)}</a>
    </div>
  </footer>
</body>
</html>`;

  save(demo.slice(1), demoHtml);
}

console.log(`Built redesigned dental & Brisa Clara demo pages into ${out}/`);
