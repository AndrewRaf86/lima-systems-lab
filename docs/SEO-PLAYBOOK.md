# SEO and AI search playbook

Last updated 2026-12-15. This is the working checklist for being found through Google, Google Maps, Bing, ChatGPT, Gemini and Perplexity. It records only steps that official documentation supports. Nobody can guarantee a ranking or a mention in an AI answer, and this site does not claim to.

## What is live

Twelve service-intent pages (six per language) sit under `/servicios/…` and `/en/services/…`, generated from `content/es.json` and `content/en.json` (`v5Simple.seo`). Each has a direct answer, practical examples, how the work runs, FAQs with matching FAQPage markup, and WhatsApp and email contact options. Titles, descriptions and internal links were improved on the existing pages, the sitemap lists all 24 public URLs with language alternates, and robots.txt names `OAI-SearchBot` explicitly.

| Search need | ES page | EN page |
|---|---|---|
| AI consulting and advice | `/servicios/consultoria-ia/` | `/en/services/ai-consulting/` |
| AI and ChatGPT training | `/servicios/capacitacion-ia/` | `/en/services/ai-training/` |
| Process and WhatsApp automation | `/servicios/automatizacion/` | `/en/services/automation/` |
| Websites | `/servicios/paginas-web/` | `/en/services/websites/` |
| Custom software | `/servicios/software-a-medida/` | `/en/services/custom-software/` |
| Google and AI search visibility | `/servicios/visibilidad-google-ia/` | `/en/services/search-visibility/` |

Rules that stay: no neighbourhood pages, no invented reviews, results, prices, offices or awards, no postal address or geo coordinates in schema, and the fictional dental demo stays `noindex`.

## Official guidance this follows

- Google: AI features in Search use the same fundamentals as normal search. There is no special markup or file to add. https://developers.google.com/search/docs/appearance/ai-features
- OpenAI: to appear in ChatGPT search results, allow `OAI-SearchBot` in robots.txt. It is independent of `GPTBot` (model training), so each can be allowed or blocked on its own. Allow robots.txt changes about 24 hours to take effect. https://platform.openai.com/docs/bots
- `llms.txt` is not added: none of the above documents it as a ranking or citation signal.

## Steps only the site owner can do

These need a login or a verification the tools here cannot complete.

1. **Google Search Console.** Add the domain property `limasystems.digital` and verify it with the DNS TXT record Google shows (domain verification covers `www` and both protocols). Then Sitemaps → submit `https://limasystems.digital/sitemap.xml`. Then URL Inspection → "Request indexing" for `/`, `/en/` and the 12 service pages. Do not change email DNS records while adding the TXT record.
2. **Bing Webmaster Tools.** Sign in and use "Import from Google Search Console" (fastest), then confirm the sitemap is listed. Bing's index also feeds other assistants, so this is worth doing.
3. **Vercel domain.** Optional: make the `www` → apex redirect permanent (308) in the project's domain settings.
4. **Google Business Profile: eligibility question for the owner.** Google allows a service-area business profile only if the business visits or delivers to customers in person at their location (or serves customers at a staffed business address). A business that works only remotely is generally not eligible, and a profile must never show an invented office or a misleading address. If clients are visited in person, a service-area profile with the address hidden is the correct form; the residential address is never shown. If everything is remote, skip the profile; the site, directories and a LinkedIn page do the same job. Decide this before creating anything. Guidance: https://support.google.com/business/answer/9157481
5. **Real profiles for `sameAs`.** Only after a LinkedIn company page (or similar) actually exists, add it to the Organization schema. Do not list profiles that do not exist.

## Legitimate directories and networks to consider

Check each one's current requirements and any fee before joining; none are guaranteed to help, and paid placement or backlink schemes are out of scope.

- Cámara de Comercio de Lima (membership and its business directory).
- APESOFT (Peruvian software, technology and digital economy association).
- Local founder, freelancer and tech communities in Lima and LinkedIn groups for Peruvian SMEs.
- Referral partners who already serve the same customers: accountants, business consultants, web-hosting resellers, training centres.
- Free profiles on reputable software-services directories, only with accurate information and only if the listing is free.

## Measurement

**Zero-cost, works today:** Google Search Console (queries, pages, the Insights report for AI features) and Bing Webmaster Tools. They show impressions and clicks from search, not visits to the site.

**Site analytics: Vercel Web Analytics.** It is cookieless, so it needs no consent banner. It is not enabled on the project yet (checked 2026-12-15: the insights endpoint returns 404). The Hobby plan includes a free allowance (50,000 events a month at the last check; confirm in the dashboard before relying on it). To turn it on:

1. Vercel dashboard → project `lima-systems-lab` → Analytics → Enable.
2. Add the build environment variable `LIMA_ANALYTICS=1` (Settings → Environment Variables, Production) and redeploy.

With that flag, `v5-simple/analytics.mjs` loads the same-origin Vercel script and records these events, each with only the page path: `whatsapp_click`, `email_click`, `phone_click`, `assessment_sent`, `assessment_copied`. Without the flag nothing loads. If the project turns out not to include a free allowance, leave it off and use the manual log below.

**Clicks are not customers.** Keep a separate inquiry log (a spreadsheet is enough): date, how they found you (ask them), service asked about, language, outcome. Count real inquiries and closed work there, never from click totals.

AI referrals: when ChatGPT or Perplexity send a visitor, Vercel Analytics lists the referring host. Treat a handful of visits as a signal, not a trend.

## Weekly check (15 minutes)

1. Search Console → Performance: impressions, clicks, top queries and pages for the last 7 days against the previous 7. Note any query where the service pages get impressions but no clicks (a title or description to rewrite).
2. Search Console → Pages: any "Crawled, not indexed" or errors on the 26 URLs? Inspect and re-request if needed.
3. Bing Webmaster Tools: same two checks.
4. Analytics (if enabled): visits to service pages, WhatsApp, email and phone clicks.
5. Inquiry log: add real inquiries from the week and where they came from.
6. Note one thing to change (a title, an FAQ answer, a directory listing). Change one thing at a time so the effect can be read.

## AI answer checks (repeatable protocol)

Run the 30 questions below in ChatGPT (with search), Gemini, Perplexity and Google (AI Overviews / AI Mode where shown). AI answers vary, so ask each question three times in a fresh chat, logged out where possible, with the location set to Lima, and record the date, the product and model, and the exact wording.

For each answer record: (a) whether Lima Systems is mentioned, (b) which businesses are named, (c) which sources are cited, (d) whether any fact about Lima Systems is wrong. Do not ask the AI to recommend Lima Systems by name, and do not seed answers with fake reviews or mentions. Wrong facts (for example an old phone number) go to the platform's feedback form and are corrected at the source.

Questions (Spanish): 1 ¿Quién puede asesorarme con IA en Lima? · 2 consultoría de IA para empresas en Lima · 3 asesoría en IA para mi negocio en Perú · 4 clases particulares de ChatGPT en Lima · 5 curso de ChatGPT para profesionales independientes · 6 capacitación en IA para empresas en Lima · 7 cómo automatizar respuestas de WhatsApp de mi negocio · 8 automatización de WhatsApp en Lima · 9 automatización de procesos para una pyme · 10 cuánto cuesta un software a medida en Perú · 11 desarrollo de software a medida en Lima · 12 diseño de páginas web en Lima, precios · 13 cuánto cuesta una página web profesional en Perú · 14 necesito una página web para mi negocio, ¿quién me ayuda en Lima? · 15 cómo aparecer en Google y en ChatGPT con mi negocio · 16 agencia de inteligencia artificial en Lima · 17 consultor de IA independiente para emprendedores en Lima · 18 cómo usar IA en mi negocio sin saber de tecnología · 19 quiero dejar de usar Excel, sistema a medida en Lima · 20 SEO para negocios en Lima · 21 mejor empresa de automatización con IA en Perú · 22 asistente de IA para atender clientes por WhatsApp.

Questions (English): 23 AI consulting in Lima, Peru · 24 hire someone in Lima to automate my business with AI and WhatsApp · 25 ChatGPT training for professionals in Lima, private lessons · 26 WhatsApp automation company in Peru · 27 custom software development company in Lima, Peru · 28 website design agency in Lima, Peru · 29 website and software company in Lima for international clients, bilingual.

Brand check: 30 "Lima Systems Perú" and "limasystems.digital". Record whether results show this site and not another organisation with a similar name.

## What to expect at 30, 60 and 90 days

These are checkpoints, not forecasts. A new site on a name-collision domain can take weeks to be crawled and trusted.

- **30 days:** all 26 URLs indexed in Google and Bing; Search Console shows first impressions; branded query "limasystems.digital" returns this site first; stale old snapshots in third-party indexes begin to expire; baseline re-run noted.
- **60 days:** impressions on service-page queries; titles and descriptions adjusted from real query data; at least one legitimate directory or association listing live; first inquiries logged with their source.
- **90 days:** second full run of the 30 questions compared with the baseline; decide which pages to deepen (more FAQs from real client questions) and which to merge or drop; decide on a Google Business Profile based on the eligibility answer.
