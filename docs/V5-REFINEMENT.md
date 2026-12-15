# Version 05 refinement (branch `v5-editorial-simple-refined`)

Based on Antigravity's `v5-editorial-simple` at `bacfd21`. That branch is untouched.

**Status (2026-12-15): approved by Andrew and made the production site.** `scripts/build-site.mjs` now builds `v5-simple/` (indexable, `LIMA_PUBLISH=1`). The previous site, Lima Inteligente, is still in `inteligente/`. Rollback tags: `rollback-before-v5-2026-12-15` (the Lima Inteligente production commit `bc3bee5`), `rollback-before-inteligente-2026-12-14`, `rollback-before-cleanup-2026-12`. The migration steps below are kept as the record of what was done and how to undo it.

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

## Migration to production (needs Andrew's approval; nothing below has been done)
Dry run: a publish build of V5 was compared with the current production build. Every production URL exists in V5 with the same canonical, hreflang pairs, robots rule and `<html lang>`; every sitemap URL is kept (4 of 4, plus 8 new); `robots.txt` is byte-identical; `/mark.svg` still resolves; the demo pages stay `noindex`. `tests/v5-simple.test.mjs` re-checks all of this on every run.

**Before**
1. Andrew approves, and decides the items in `docs/V5-ASSET-AUDIT.md` (hero image, portrait, Dreamglade screenshot).
2. Tag production: `git tag rollback-before-v5-2026-12-15 bc3bee5` and `git push origin rollback-before-v5-2026-12-15` (done). Production deployment to restore: `dpl_A1QAyWxSRj27vrtZhyqtVHpmJaVg`.

**Change (one small PR from this branch, after approval)**
3. `scripts/build-site.mjs`: replace `await import('../inteligente/build.mjs')` with `await import('../v5-simple/build.mjs')`, and update the two comments and the final log line. `LIMA_PUBLISH=1` is already set there. Keep `inteligente/` in the repo for rollback.
4. `vercel.json` needs no change. `/auditoria` and `/en/audit` redirect to `/#services` and `/en/#services`, and V5 now has that anchor on both home pages (covered by a test). `/insights` stays a clean 404.
5. Nothing else in `vercel.json` or the Vercel project changes: no DNS, no domain, no environment variables.

**Verify before merging** (on the PR's Vercel preview, then locally)
6. `npm test`; `npm run build`; `BASE=<local server on dist> node v5-simple/check.cjs`; Lighthouse on `/`, `/servicios/`, `/en/` and `/dental/`.
7. Confirm in `dist/`: 12 URLs in `sitemap.xml`, `robots.txt` allows all, demo pages `noindex`, only `hello@limasystems.digital` and WhatsApp +51 964 312 984, no private paths, no third-party requests.

**After merge** (Vercel deploys `main` by itself)
8. Fetch the live URLs; check status 200, canonical, `noindex` on the demos, the `/auditoria` redirect, a 404 on `/insights/`, and the contact links.
9. Follow `docs/V5-SEARCH-CONSOLE.md` to resubmit the sitemap.
10. Known small change: the old social-preview images (`/assets/shop.webp`, `chair.webp`, `clinic.webp`) no longer exist. Pages now point to new images; platforms refresh their cache the next time a link is shared.

**Rollback** (any of these, fastest first)
- Vercel dashboard, Deployments, open `dpl_A1QAyWxSRj27vrtZhyqtVHpmJaVg`, "Promote to Production" (instant; no code change).
- `git revert -m 1 <merge-commit>` on `main` and push; Vercel redeploys the old build.
- Check out tag `rollback-before-v5-2026-12-15` (or `rollback-before-cleanup-2026-12`) and redeploy it.
After a rollback, re-check `/`, `/en/`, `/dental/`, `/sitemap.xml` and `/robots.txt`.

URLs kept: `/`, `/en/`, `/dental/`, `/en/dental/`, `/dental/demo/`, `/en/dental/demo/`. New: `/servicios/`, `/proyectos/`, `/nosotros/`, `/herramientas/`, `/en/services/`, `/en/work/`, `/en/about/`, `/en/tools/`.

## Related documents
- `docs/V5-ASSET-AUDIT.md`: image origins, font licences, items needing approval.
- `docs/V5-ANALYTICS-PLAN.md`: Vercel Web Analytics, Plausible and Google Analytics compared (nothing installed).
- `docs/V5-SEARCH-CONSOLE.md`: Search Console and sitemap checklist.
