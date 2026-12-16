# Version 05 asset audit

Checked on 15 December 2026 from the files in this branch and their git history. Nothing was uploaded or looked up outside the repository.

## Images
| File (as served) | What it is | Evidence | Status |
|---|---|---|---|
| `miraflores-coast*.webp` (home hero) | Desk by a window over the sea | The original JPEG carried Google Content Credentials (C2PA) with `digitalSourceType: trainedAlgorithmicMedia` and a SynthID mark: AI-generated. It is not a photo of a real office. | Labelled "Imagen generada con IA" / "AI-generated image" (caption and alt). **Andrew to approve** keeping it, or replace it with a real photo. |
| `dental-suite*.webp` (dental page, demo hero) | Clinic interior for the fictional Brisa Clara Dental | Same credentials: AI-generated. `brisa-clara-lounge.jpg` was a byte-identical copy and was removed. | Labelled AI-generated on the dental page, the demo and the demo footer. Fine for a clearly fictional demo. Not to be used as if it were a real clinic. |
| `team-workspace.webp` (home, about) | Crop of the AI-generated office image already used in the hero | Derived from `miraflores-coast.webp`; no people. Labelled "Imagen generada con IA" / "AI-generated image". It replaced a personal portrait on 15 December 2026. | None. |
| `proof-dreamglade*.webp` (home, projects) | Screenshot of the Dreamglade home page | A capture of the live site, first added 10 June 2026. `docs/PROJECTS.md` says rights to reproduce client names and screenshots must be cleared before public use. | **Andrew to confirm** permission from Dreamglade, or remove the image (the text can stay). |
| Atlas, Master Lifting | No images used | none | none |
| Production assets `chair/clinic/shop.webp`, `district.svg` | Used by Lima Inteligente today | Not carried into Version 05. They were not audited here and are not needed. | none |

Converting to WebP drops the embedded credentials, so the AI labels on the page are the only disclosure. Keep the originals if you want to prove origin later.

## Fonts (all SIL Open Font License 1.1, served from the site itself)
| Font | Use | Copyright holder in the licence file |
|---|---|---|
| Archivo | headings, navigation | The Archivo Project Authors |
| Plus Jakarta Sans | body | The Plus Jakarta Sans Project Authors |
| Instrument Serif | display italics | The Instrument Serif Project Authors |
| IBM Plex Mono | labels | IBM Corp. |
| Inter, Newsreader | Brisa Clara demo only | The Inter Project Authors; The Newsreader Project Authors |

The OFL allows free use, embedding and redistribution, including commercial use, if the licence text travels with the font files. The six licence files are in `v5-simple/assets/fonts/` and are published with the build. The fonts are not sold on their own and are not renamed. No request goes to Google Fonts any more.

## Other
- No stock or third-party photographs, icons or scripts. No analytics.
- The Fidel contact number, JARVIS, AI & Industry Pulse and every retired name are absent from the build (tests enforce this).

## Decisions for Andrew
1. Hero image: keep (labelled AI-generated) or replace with a real photograph.
2. Portrait: confirm ownership and consent to publish.
3. Dreamglade screenshot: confirm permission, or remove it.
