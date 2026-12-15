# Lima Inteligente · local review

Run node scripts/build-local-previews.mjs from this worktree to regenerate both designs and the inherited email snapshot. For this version use python3 -m http.server 8175 --bind 127.0.0.1 --directory dist/inteligente. Editorial uses port 8174 and dist/editorial. The inherited production build erases dist, so avoid it during local comparison.

The question is editable. The industry selection initializes the WhatsApp example until a user edits it. The map illustration never shows a search result. Search does not contact an external provider. The pricing details and credit remain internal proposals. See PHOTO-PLAN.md for stock photo and font attribution.

## Contact inventory

The only input is site.email at src/config/site.mjs line 4. The two generated src/config/site.mjs copies are under dist/editorial and dist/inteligente. Each design has a Spanish index.html and en/index.html. Each contact section renders one email text and one mailto destination below the WhatsApp action. The local inherited index.html snapshot contains organization email (363), top review link (395), contact button (533), link and visible address (535) and compact email action (552). It is excluded from both previews. Only its email was updated. The older external checkouts and live site were left alone.

## Checks and open decisions

Node tests passed 13/13 and legacy lint passed. Run each design's check.cjs with Playwright, Chrome and axe-core. Both ES and EN passed at 320, 375, 390, 430, 768, 1024 and 1440. The checks include email, WhatsApp URLs, menu and Escape, language switching, mock clipboard, reset, recommendations and approval. Expanded axe checks at 390 and 1440 returned no violations. Both project destinations returned 200. No blocked strings or personal Gmail in generated previews. Screenshots are local in docs/evidence. Mobile Lighthouse reports in .session3 measured 97 ES and 98 EN performance, 100 accessibility and best practices, 69 SEO with intentional noindex.

No physical devices, other engines, screen readers, actual clipboard or message delivery tested. Mailbox and forwarding confirmed by owner. No hosting or DNS work. Confirm project permissions, final pricing and tax treatment, credit terms and complaints destination before release. Stop for review.
