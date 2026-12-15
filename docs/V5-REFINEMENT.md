# Version 05 refinement (branch `v5-editorial-simple-refined`)

Based on Antigravity's `v5-editorial-simple` at `bacfd21`. That branch is untouched. Nothing here is wired into `npm run build`, `vercel.json` or production.

## What changed
- Services page now follows the four public categories (Websites and Google, WhatsApp and automation, Practical AI and training, Custom software and support). All 13 capabilities are kept, the digital audit has its own call to action, and the industries list from Lima Inteligente is back.
- Home cards deep-link to their category. Hero, meta title and description now name the full audience (businesses, startups, entrepreneurs, independent professionals, individuals; Peru and abroad).
- Photographs are labelled honestly: the hero image is captioned "Imagen ilustrativa", and the clinic photos say they are AI-generated on the dental page, the demo and the demo footer. Alt text matches.
- Fonts are self-hosted (OFL, licences in `v5-simple/assets/fonts/`). No Google Fonts requests. Photos are WebP with responsive sizes; the duplicate clinic JPEG is gone.
- Readability: no one-word last lines, shorter measures, plan timing line height, "A cotizar" tag no longer wraps, assessment result heading has weight.
- Copy: "SEO local" replaced with plain wording, consistent "Diagnóstico rápido" / "Quick assessment", FAQ answer no longer points to a section that is not on the page.
- New regression tests (`tests/v5-simple.test.mjs`) and a browser check (`v5-simple/check.cjs`).

## Preview and checks
```sh
node v5-simple/build.mjs
python3 -m http.server 8185 --bind 127.0.0.1 --directory dist/v5-simple
BASE=http://127.0.0.1:8185 node v5-simple/check.cjs   # needs Playwright and axe-core
npm test
```
Preview builds are `noindex, nofollow`. `LIMA_PUBLISH=1` makes the 12 public pages indexable; the demo stays noindex either way.

## Migration to production (needs Andrew's approval)
1. Tag the current production commit (`rollback-before-v5-<date>`) and note its Vercel deployment id.
2. New branch from `main`; merge this branch.
3. Point `scripts/build-site.mjs` at `v5-simple/build.mjs` with `LIMA_PUBLISH=1` (it currently imports `inteligente/build.mjs`). Keep `inteligente/` in the repo for rollback.
4. `vercel.json`: `/auditoria` and `/en/audit` should go to `/servicios/` and `/en/services/` (V5 has no `#services` section). Leave `/insights` as a clean 404.
5. Verify locally: `npm test`, `check.cjs`, Lighthouse on a publish build, sitemap (12 URLs), canonical and hreflang pairs, robots.
6. PR, merge, let Vercel deploy `main`, then fetch the live URLs and confirm contacts, noindex on the demo and 404 on private paths.
7. In Google Search Console, resubmit `sitemap.xml` and inspect `/`, `/servicios/` and `/en/`.

Rollback: promote the previous Vercel deployment (instant), then `git revert` the merge on `main`.

URLs kept: `/`, `/en/`, `/dental/`, `/en/dental/`, `/dental/demo/`, `/en/dental/demo/`. New: `/servicios/`, `/proyectos/`, `/nosotros/`, `/herramientas/` and `/en/services/`, `/en/work/`, `/en/about/`, `/en/tools/`.

## Analytics (not installed)
Recommended: one cookieless, privacy-friendly counter (Vercel Web Analytics, since the site is already there, or Plausible) loaded only after approval. Track outcomes, not people: WhatsApp link clicks (by page and by button), email and phone clicks, assessment result viewed, message copied, language switch, dental demo opened. Add `data-track` attributes in the build and one small script; never send the text of a message or any form data. Clicks are not conversations, so ask "¿Cómo nos encontraste?" in the first WhatsApp reply and keep a simple tally. Google Search Console is free and shows how people find the site.
