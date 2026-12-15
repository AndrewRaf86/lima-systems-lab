# Session 4 · Dental pilot and sales kit · local review

Date: 14 December 2026. Branch `claude-code-session4` (from the Codex snapshot `a02b949` on `codex-session4-wip-snapshot`). Everything is local. Nothing was pushed, deployed or sent. Every price is pending approval. Lima Editorial, Lima Inteligente and the Directo homepage were not changed.

## What was built

| Area | Result | Where |
| --- | --- | --- |
| Strategy | Dental first, physiotherapy second, company stays general. Evidence table with trust levels, pricing challenge against the S/499 signal, hypotheses, unresolved questions | docs/sales/STRATEGY.md |
| Packages | Exact deliverables, exclusions, time, labor and margin model, operating costs, optional support, direct quote path | docs/sales/PACKAGES.md, `dentalPilot` and `dentalSupport` in src/config/site.mjs |
| Dental landing, ES and EN | Problem, checks, 4-step method, three packages with includes and excludes, quote path, support, limits, FAQ, final CTA. noindex | directo/dental.mjs, copy in content/*.json under `dental` |
| Fictional clinic demo, ES and EN | Brisa Clara Dental, services, request tool, steps, sample location, team and reviews spaces that say the clinic supplies them, contact space with no live channel | same files, `clinicPreview` in src/config/site.mjs |
| Reusable template | The demo is the base. Build fails if it gains a contact or a rating. Steps for a real client | docs/sales/TEMPLATE.md |
| Sales guide | One A4 page, Spanish and English side by side | internal/sales/pdf/guia.pdf |
| Sample audit | Two A4 pages, fictional clinic, evidence table, three fictional competitors, prioritized fixes, implementation, measurement. ES and EN | internal/sales/pdf/auditoria-es.pdf and auditoria-en.pdf |
| Prospect tracker | Single file, mobile friendly, ES/EN toggle, referral source, consent, needs, next action, proposal status, payments, configurable commission, JSON backup and import | internal/sales/tracker.html, logic in internal/sales/core.mjs |
| 30-day plan | Weekly objectives, targets, referral strategies, decision rules | docs/sales/VALIDATION-30-DAYS.md |
| Sales training | Bilingual scripts, discovery questions, ten objections, rules | docs/sales/TRAINING.md |
| Expansion | Physiotherapy, aesthetics, tourism, gyms, professional services, restaurants | docs/sales/EXPANSION.md |
| Local hub | One page linking everything, with live server status | http://127.0.0.1:8177/ |

## Decisions made (all reversible)

1. **Templates not found.** The original dental template and the two Surco demos are not in the approved folders. A read-only search covered this worktree, the main checkout, the parent folder, `previews/`, `public/` and `site-build/`. Brisa Clara Dental is the base. If you locate the originals, compare them with TEMPLATE.md before reuse.
2. **Prices stayed as Codex set them** (S/390, S/1,490, S/2,800). I added a proposed S/150 monthly support and a proposed 100% audit credit within 30 days. Both are pending approval.
3. **The paid audit now produces assets** (report, three comparisons, drafts, call), and a direct quote path skips it for owners with an obvious fix. Rationale in STRATEGY.md section 5.
4. **The 57% and 51% figures appear only in internal material**, labelled as an internal sample. They are not on the dental landing page, because the dataset is not in this repository.
5. **The second representative is not named** in any file. Her role is described as exploratory and the tracker commission defaults to zero. This follows the project rule against naming her in new files.
6. **The sales kit outputs live in docs/evidence/kit/** because the existing server on 8177 serves that folder, and docs/evidence is git-ignored. The PDFs are copied to internal/sales/pdf/ so they are versioned.
7. **Docs are English with bilingual scripts.** Customer-facing items are Spanish and English.
8. The dental landing keeps the three existing price cards, and `S/ 150` for support is shown with the pending label.

## Tests and method

- `node --test tests/*.test.mjs`: 26 of 26 pass (13 from earlier sessions, 13 new in tests/dental.test.mjs: copy parity, pending prices, fictional config, no contact links or ratings or schema in the demo, noindex, WhatsApp intents, tracker commission and validation, backups, docs content).
- `node directo/dental-check.cjs`: landing and demo pass in ES and EN at 320, 375, 390, 430, 768, 1024 and 1440 (no overflow, no failed requests, noindex, seven WhatsApp links on the landing, zero external or contact links on the demo, selection and copy flow, axe WCAG 2.2 AA zero violations at 390 and 1440).
- `node internal/sales/check.cjs`: tracker add, edit, overpayment block, default and override rates, persistence after reload, filter, backup, delete, import, invalid import, layout at 320 to 1440 in both languages, axe zero violations; hub links all return 200, preview status dots, rendered docs.
- `node internal/sales/pdf.cjs`: PDFs render with the expected page counts (guide 1, audits 2) and no clipped content.
- Regression: `directo/check.cjs`, `editorial/check.cjs` and `inteligente/check.cjs` all still pass. `git status` shows no change to the editorial or inteligente folders.
- How to run the checks: Playwright and axe-core are not installed in this worktree. They were used from another local project through `NODE_PATH` (see HANDOFF.md). Nothing was installed.

## Not tested

Physical devices and other browser engines, screen readers, print on a physical printer, real WhatsApp delivery, the clipboard on a real device, Safari file storage for the tracker, and any customer reaction. The audit numbers and findings are fictional by design.

## Open decisions for Andrew

1. Do you approve the S/390 audit with a credit, or do you prefer dropping it as a paid item if the first reviews show it does not sell?
2. Is S/150 a month right, or should support be quoted per client?
3. Total prices with IGV and consumer rules (open since Session 1).
4. Where are the original dental templates and the S/499 provider reference?
5. Where is the Google Maps sample, and how was "no website" defined?
6. Who may contact businesses, and what is the representative arrangement (commission, written terms)?
7. Health advertising rules for clinics in Peru need a lawyer or the clinic's adviser. We make no compliance claims.
