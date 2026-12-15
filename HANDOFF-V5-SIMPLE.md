# Version 05 Simple (`v5-editorial-simple` branch)

This branch starts cleanly from `bc3bee5` and adds `v5-simple/` without modifying `inteligente/`, `editorial/`, `directo/`, `scripts/build-site.mjs`, or `vercel.json`.

## What is in `v5-simple/`
- **Visual language:** Warm bone (`#F2EFE9`), warm tint (`#E8E3D9`), stark black (`#0D0D0D`), vermilion accent (`#B82A14`), `Instrument Serif` + `Archivo` + `Plus Jakarta Sans` (18px base) + `IBM Plex Mono`.
- **Short homepage for Lima businesses (`/` and `/en/`):** Hero with plain Peruvian Spanish + 4 simple cards + compact real proof (Dreamglade, Atlas Private Journeys, Master Lifting & Rigging) + Andrew's portrait + WhatsApp CTA.
- **Details behind clicks (4 subpages):**
  - `/servicios/` & `/en/services/` — All services from `content/*.json` (`inteligente.services`) + scoping steps.
  - `/proyectos/` & `/en/work/` — Only the 4 approved projects from `bc3bee5` (Dreamglade, Atlas Private Journeys, Master Lifting & Rigging, fictional Brisa Clara Dental demo). No JARVIS, no AI & Industry Pulse.
  - `/nosotros/` & `/en/about/` — About Andrew, process, and FAQ.
  - `/herramientas/` & `/en/tools/` — Existing deterministic quick assessment (`inteligente/assess.mjs`).
  - `/dental/` & `/en/dental/` — Redesigned editorial proposal page for Lima dental clinics (3-column quote plans, sunlit boutique suite imagery, WhatsApp CTAs).
  - `/dental/demo/` & `/en/dental/demo/` — Redesigned serene boutique fictional clinic demo (**Brisa Clara Dental**, strictly contactless, no ratings, `noindex, nofollow`, wired to `directo/clinic.mjs`).

## Local Preview & Checks
```sh
node v5-simple/build.mjs
python3 -m http.server 8185 --bind 127.0.0.1 --directory dist/v5-simple
npm test
```
All preview builds stay `noindex, nofollow` unless `LIMA_PUBLISH=1` is explicitly set (and `/dental/demo/` stays `noindex, nofollow` always).
