# Website analytics plan (proposal only: nothing is installed or activated)

Prices and policies checked on 15 December 2026 on each vendor's own pages. Confirm at checkout.

## What we want to know
How many people visit, where they come from, which pages they read, and how many start an inquiry (WhatsApp, email, phone, assessment). We do not need to identify anyone.

## Comparison
| | Vercel Web Analytics | Plausible | Google Analytics 4 |
|---|---|---|---|
| Cost | Free on Hobby up to 50,000 events a month, one-month history, and collection pauses past the limit. On Pro, $0.03 per 1,000 events with 12 months of history. Check which plan the project is on in the Vercel dashboard. | About $9 a month for up to 10,000 pageviews (30-day free trial). Cancel any time. | Free |
| Cookies | None. Visitors are a hash of the request that is discarded after 24 hours. | None, no persistent identifiers. Data stays on servers in the EU. | Sets `_ga` cookies and a client ID. |
| Consent | No banner needed on the vendor's description. | No banner needed on the vendor's description. | In Peru (Law 29733) analytics cookies that identify visitors need prior, informed consent. That means a consent banner that blocks the script until accepted. |
| Custom events (inquiry clicks) | Included on Hobby (2 properties per event) and Pro (8). Counts toward the 50,000 events. | Included on every plan: goals and custom events. | Yes, with more setup. |
| Setup | One snippet. The site is already on Vercel. | One script tag and a Plausible account. | Tag, property, consent banner, filters. |
| Detail | Basic: pages, referrers, countries, devices. | Simple dashboard, UTM, goals, funnels on higher plans. | Deepest, and the most complicated. |
| Risk | Event cap on Hobby. | Another subscription and another vendor. | Banner needed, more personal data, heavier script, hurts the 100 Lighthouse scores. |

## Recommendation
Start with **Vercel Web Analytics** if the project is on Hobby: it costs nothing, adds no cookies and no banner, and reports page views. Add the few custom events below; they count toward the same 50,000 events. If Andrew wants goals and inquiry counts with no plan limits, choose **Plausible**. Choose Google Analytics only if there is a specific need such as ad campaigns, because it brings a consent banner.

## How to measure customer inquiries
Count actions, not people. Name each event once and add no personal data or message text.
- `whatsapp_click` with the page and the button (hero, services, dental, assessment).
- `email_click`, `phone_click`.
- `assessment_result` (a recommendation was shown), `assessment_message_copied`.
- `dental_demo_opened`, `language_switch`.
Implementation when approved: a `data-track="..."` attribute on each link in the build and one small script, about 20 lines, that sends the event. Test locally with analytics off. Re-run Lighthouse afterwards.

A click is not a conversation. Ask "¿Cómo nos encontraste?" in the first WhatsApp reply and keep a simple tally (web, Google, Instagram, referral). Add `?utm_source=...` to links you share in posts, so visits from Instagram or a business card show up by name. Google Search Console (free) shows search queries and indexing. See `V5-SEARCH-CONSOLE.md`.

## Privacy
Whichever tool is chosen: add a short line to the privacy section naming it and saying no cookies or personal data are stored; never put names, phone numbers or email addresses in URLs or event properties; keep the assessment and demo inputs out of analytics.

## Decision needed
Which option, and whether the Vercel project is on Hobby or Pro. Nothing is installed until Andrew approves.
