# Handoff to Codex · Session 4

Read first: AGENTS.md, docs/SPEC.md, docs/SESSION-4.md, docs/sales/STRATEGY.md. Work only in this worktree (`redesign-2026`). Keep everything local. Do not push, deploy, change DNS, Vercel or Hostinger, contact businesses or send messages.

## Branches and commits

- `codex-session4-wip-snapshot`: your unfinished Session 4 files, committed as they were (`a02b949`). Use it to compare.
- `claude-code-session4`: created from that snapshot. Holds the Session 4 sales kit work. Start from this branch.
- `redesign-2026` and `main` were not changed.

## Local previews (leave running)

| Port | Serves | URLs |
| --- | --- | --- |
| 8174 | dist/editorial | http://127.0.0.1:8174/ and /en/ |
| 8175 | dist/inteligente | http://127.0.0.1:8175/ and /en/ |
| 8176 | dist/directo | http://127.0.0.1:8176/ and /en/, /dental/, /en/dental/, /dental/demo/, /en/dental/demo/ |
| 8177 | docs/evidence/kit | http://127.0.0.1:8177/ is the hub. Also guia.pdf, auditoria-es.pdf, auditoria-en.pdf, tracker.html, docs/*.html |

Do not use the inherited production build (`npm run build`). It erases dist.

## Build and check commands

```bash
node directo/build.mjs                 # rebuild dist/directo including dental pages
node scripts/build-local-previews.mjs  # rebuild all three previews and the legacy snapshot
node internal/sales/build.mjs          # rebuild the hub, guide, audits, tracker, rendered docs
node internal/sales/pdf.cjs            # render demo screenshots and the PDFs (needs 8176 running)
node --test tests/*.test.mjs           # 26 unit tests
node directo/dental-check.cjs          # dental landing and demo in browser, both languages
node internal/sales/check.cjs          # tracker, hub, docs in browser
```

Playwright and axe-core are not installed in this worktree. This session ran the browser scripts with `NODE_PATH` pointing at another local project's `node_modules` (`/Users/raf/master rigging/master-rigging-dashboard/node_modules`), read only. Use whatever setup you used before. Do not add dependencies without Andrew's approval.

## File map

- Config: `src/config/site.mjs` (`dentalPilot`, `dentalSupport`, `clinicPreview`). Copy: `content/es.json` and `content/en.json`, key `dental` and the `messages` entries ending in `Dental`.
- Dental pages: `directo/dental.mjs` (landing and demo), `directo/dental.css`, `directo/clinic.mjs` (demo behavior).
- Sales kit: `internal/sales/` (`build.mjs`, `core.mjs` tracker logic, `tracker.html`, `md.mjs`, `pdf.cjs`, `check.cjs`, `pdf/` committed PDFs).
- Documents: `docs/sales/*.md`, `docs/SESSION-4.md`, this file.
- Tests: `tests/dental.test.mjs`.
- Generated and ignored: `dist/`, `docs/evidence/` (including the kit).

## Design decisions to respect

- The demo clinic must stay fictional: no contact link, no ratings, no credentials, noindex. The build throws if `clinicPreview` gains a contact or ratings. A test checks the built HTML.
- Prices live only in `src/config/site.mjs` and always carry the pending label.
- The dental pages reuse the Directo `site.css` (cobalt on warm white, Plus Jakarta Sans) and add only `dental.css`. The demo uses a separate green and serif style that Codex created. It is meant to look like a different business.
- Never name the second representative in a new file. Never place the 57% and 51% figures on a public page until the dataset is shown.
- Contact details come from `site.mjs` only. The docs contain none.

## What remains (suggested order)

1. **Lima Directo visual design.** Andrew asked Codex to do it after the usage reset (8:40 PM). It was deliberately not touched. The Directo homepage and its checks pass as Codex left them. Follow SESSION-PROMPTS.md step 4, keep the information architecture different from Editorial, and do not break the dental links (`#services` links to `/dental/`).
2. Review the dental landing visually in both languages with Andrew. The package cards are long on mobile. Consider collapsing "Does not include" into a details element if he prefers a shorter page.
3. Find the original dental templates and the two Surco demos. If found, diff them against the base described in docs/sales/TEMPLATE.md. Issues to fix in the originals: a fallback phone number, sample ratings, and `index` robots on the Surco demos. Do that in copies, never in the originals.
4. Record the S/499 competitor (name, URL, what the price includes). Add it to STRATEGY.md section 2.
5. Add the Google Maps sample data location and definition of "no website" to STRATEGY.md.
6. After Andrew approves, add physiotherapy as a second demo using docs/sales/EXPANSION.md.
7. Open from SESSION-3 and SPEC: IGV treatment, RUC, complaints destination, image rights, domain mail.
8. Session 5 per SESSION-PROMPTS.md (combined review, Lighthouse for all three, ZIPs) only when Andrew asks. Dental pages are not part of the three-concept scoring unless he says so.

## Known limits

The PDFs use Plus Jakarta Sans from the kit folder, so open them from there or from `internal/sales/pdf/`. The tracker stores data per browser, so a Safari file or a different port shows an empty list. The hub status dots only show whether a local port answers. The audit figures and findings are fictional.
