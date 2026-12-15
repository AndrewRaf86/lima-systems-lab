# Session 1 • 14 December 2026 • review gate

## Production and isolation

GitHub AndrewRaf86/lima-systems-lab main and Vercel READY production deployment dpl_GoTT7W3UzsTTYZnVWW5bJKEgyxs4 matched [41816f33](https://github.com/AndrewRaf86/lima-systems-lab/commit/41816f33c5af3d1a4feb5a0244514cee5e545c03). Vercel aliases include limasystems.digital and lima-systems-lab.vercel.app. The existing root is still the old English brand. The change originated in eb932a9. The original Desktop checkout is one commit ahead at 88eaddd, with unrelated edited and untracked material. Left untouched. The parent comparison workspace has no commits. Work only inside /Users/raf/Documents/ChatGPT/lima websites/redesign-2026 on branch redesign-2026.

Production uses static HTML, inline CSS, Node scripts and no framework dependencies. Vercel runs npm run build, copies a fixed list into dist and uses clean URLs and trailing slashes. Old tests enforce the old contact and sitemap. The inherited build includes restaurant concepts and old redirects. It does NOT build the redesign. Never deploy it as the new site. Leave it isolated while previews use separate output directories and explicit public file allowlists. No client data, internal documents, tests, screenshots, private config or old public files in those outputs. Review old URLs before replacing production. Preserve the current production SHA for rollback.

Costa used a split coastal photo, Estudio foregrounded work and Flujo demonstrated quote/booking choices. Use their lessons only. No version pages made here. Retain static delivery with a build-time shared content layer, which fits the current toolchain. Use HTML for essential copy, small browser modules for interaction and no backend dependencies.

## Foundation contract

- [Brief](SPEC.md) consolidates all 23 sections with the eight edits. See [session plan](../SESSION-PROMPTS.md), [concepts](CONCEPTS.md), [portfolio evidence](PROJECTS.md) and [photo register](PHOTO-PLAN.md).
- content/es.json and en.json hold localized copy and demo strings. Use language('es') for / and language('en') for /en/. Build the three heroes from the editorial, inteligente and directo keys. Render all user edits as text only.
- src/config/site.mjs provides site, tel, emailLink, whatsapp(copy,intent), and offerLabels(copy). Only the internalReview option may show pending amounts, always marked pending. Never include unapproved raw prices or credit in a public bundle. Keep the complaints slot hidden until functional.
- src/demos.mjs owns discovery, example, inquiry, draft, assessment, summary and summaryLink. Generate fresh draft objects on sector/language change. Update a textarea on edit/reset. On clipboard denial show the localized manual fallback. No patient or guest data. Separate the inquiry simulation from the business contact link. Obtain explicit approval for the exact current survey summary before building a link on click. No analytics, database, AI API or automatic sending.
- Emit noindex for all previews. For a later approved release only, check self-canonicals, reciprocal languages, correct apex sitemap and robots, verified contact links, metadata, production allowlist and removal of preview-only noindex. Do not submit pages to search engines now.

## Evidence and open decisions

Node 24 tests via node --test tests/*.test.mjs cover locale/token parity, contact links, price gating, seven sectors, editing and clipboard fallback, and all 6,561 answer combinations in each language including stale approval. Five legacy checks remain separate. Chrome via Playwright loaded the ES/EN modules from an intercepted test origin, generated draft text, recommendations and contact URLs. No new site layout exists to score. Screenshots cover the two external projects only.

Andrew and accountant to settle IGV status and final customer totals, fee credit terms and invoice details. Confirm RUC and a functioning complaints destination before launch. See the [consumer code, articles 4 and 150](https://www.sat.gob.pe/TransparenciaV3/Portals/0/Docs/NormasOtrasEntidades/LEY_29571_v9.pdf). Confirm image rights and use of client work. Choose a domain alias and verify receiving and sending before swapping contact email. Vercel DNS preflight returned one A, three CAA and two ALIAS records, no MX or TXT. Missing exact provider records and approval. No DNS action. WhatsApp account reachability and actual message delivery untested.

Stop here. Begin Lima Editorial only in a separate reviewed Session 2.

The research export and four screenshot files are local-only and Git-ignored. Continue in this worktree so the references resolve. Session 1 finished with 13 of 13 tests passing, including eight foundation tests. Email provider selection is deferred.
