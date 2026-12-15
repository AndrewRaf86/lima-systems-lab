# Lima Inteligente as the primary candidate

Andrew chose Lima Inteligente on 14 December 2026. Editorial and Directo are kept as they were and get no further work. Everything is local, `noindex`, and nothing was deployed.

## What changed

- Home page copy now sells business results: a business audit, more customers finding you, a website that brings inquiries, less repeated work (automation), custom software and practical AI consulting. The existing search-question tool, inquiry tool, free assessment, FAQ and contact blocks are unchanged.
- New home sections reuse existing components: a dental focus band, a portfolio entry for the fictional clinic demo, and pricing split into the three dental packages (prices pending approval) and other services (quoted).
- Dental landing and Brisa Clara Dental demo now exist inside Inteligente at `/dental/`, `/dental/demo/`, `/en/dental/` and `/en/dental/demo/`, built by `inteligente/dental.mjs` from the same shared copy and config. The demo has no contact link, rating, external link or structured data.
- Metadata, titles, structured data (Organization, Service, FAQPage), manifest, favicon, README and package name now say Lima Systems. The old the retired brand home page, redirect pages, social image and legacy build and tests were removed (recoverable from git history). `npm run build` now builds Inteligente into `dist/`.
- Copy lives in `content/es.json` and `content/en.json` under `inteligente`, plus the `heroes.inteligente` strings. Shared copy used by the other concepts was not edited.

## Decisions for Andrew

1. General (non-dental) services no longer show the older S/ amounts from `site.mjs`; they say "quoted". The dental packages keep S/390, S/1,490 and S/2,800, all pending approval. Remove or restate the old amounts in `site.mjs` when you decide.
2. The site stays `noindex` until you approve publishing. Set `robots` in `src/config/site.mjs` when ready.
3. Real photos, a founder section and testimonials are not included, because none are approved.

## Checks

`node --test tests/*.test.mjs` (31 tests) and `node inteligente/check.cjs` (es/en, 320 to 1440 px, axe WCAG 2.2 AA, buttons, forms, menu, language switch, dental landing and demo).


## Session 6: all-industry strategy (December 2026)
- Home: hero with a quick assessment (inteligente/assess.mjs, predefined answers, no AI call), 13 services in 6 groups, 10 industries, projects, how we quote, FAQ, contact. Dental is a secondary resource at /dental/ and /dental/demo/ (fictional clinic, always noindex).
- No public prices. Every offer is quoted.
- Production build: `npm run build` sets LIMA_PUBLISH=1 (indexable, robots Allow, sitemap). Preview builds (`LIMA_OUT=<folder> node inteligente/build.mjs`) stay noindex.
- Public bundle contains only public content (content/*.json is trimmed to what scripts need) and a generated site.mjs with contact and the fictional clinic.
- Research and decisions: docs/research/POSITIONING-2026-12.md.
