# Google Search Console and sitemap checklist

Do after the production switch is approved and live. Sign in with the Google account that should own the site.

## One time
1. Open Search Console and add a **Domain** property for `limasystems.digital`. Verify with the DNS TXT record Google shows. Adding a TXT record is a DNS change: have Andrew approve and make it (it does not touch email records). If DNS access is a problem, add a **URL-prefix** property for `https://limasystems.digital/` and verify with the HTML file or meta tag instead; the tag would be one small commit.
2. Confirm the property shows the site as `https://limasystems.digital/` (no `www`).
3. Add a second user (Andrew's backup address) as Owner.

## At launch
4. Sitemaps, then enter `sitemap.xml` and Submit. Expect status Success and 12 discovered URLs.
5. URL Inspection: paste each of `/`, `/en/`, `/servicios/`, `/en/services/`, `/dental/`, `/en/dental/`. Check "URL is on Google" or request indexing. Check the user-declared canonical matches the page and that the language alternates are seen.
6. Inspect `/dental/demo/` and `/en/dental/demo/`: expected result "Excluded by noindex". This is correct.
7. Open `https://limasystems.digital/robots.txt` and `https://limasystems.digital/sitemap.xml` in a browser: both load and robots allows crawling.

## After 3 to 7 days
8. Pages report: 12 indexed, only the two demos excluded by noindex. Any other exclusion needs a reason.
9. Page experience / Core Web Vitals: expect good.
10. Links to `/auditoria` and `/en/audit` still redirect.

## Monthly (10 minutes)
- Performance: queries, clicks, impressions, average position, country (Peru versus abroad).
- Pages and Sitemaps: indexed count against 12.
- Note any manual action or security issue (should be none).

Also set up a free Google Business Profile for Lima Systems if the business has a service area, and link the site from the Instagram and WhatsApp Business profiles.
