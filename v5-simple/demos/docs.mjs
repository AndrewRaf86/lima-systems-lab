// Demo 2: compare a quotation with a purchase order. Differences are computed, not scripted.
// Pure functions, shared by the static build, the page script and the unit tests.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const money = (n, lang) => new Intl.NumberFormat(lang === 'es' ? 'es-PE' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const day = (iso, lang) => new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
const total = (doc) => doc.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
const signed = (n, text) => (n > 0 ? '+' : '−') + text;

// Each finding points at one place in each document. `at` values are the row ids used by renderDoc.
export function compare({ quote, order }, lang, t) {
  const out = [];
  const add = (type, title, q, o, at, note = '') => out.push({ id: `${type}-${out.length + 1}`, type, title, quote: q, order: o, at, note });
  quote.lines.forEach((l) => {
    const m = order.lines.find((x) => x.code === l.code);
    if (!m) return add('item', l.item, `${l.qty}`, t.notListed, l.code);
    if (m.qty !== l.qty) add('quantity', l.item, `${l.qty}`, `${m.qty}`, l.code, signed(m.qty - l.qty, Math.abs(m.qty - l.qty)));
    if (m.price !== l.price) add('price', l.item, money(l.price, lang), money(m.price, lang), l.code, `${signed(m.price - l.price, money(Math.abs(m.price - l.price), lang))} ${t.perUnit}`);
  });
  order.lines.filter((l) => !quote.lines.some((x) => x.code === l.code)).forEach((l) => add('item', l.item, t.notListed, `${l.qty}`, l.code));
  if (quote.delivery !== order.delivery) {
    const days = Math.round((Date.parse(order.delivery) - Date.parse(quote.delivery)) / 864e5);
    add('date', t.delivery, day(quote.delivery, lang), day(order.delivery, lang), 'delivery', `${signed(days, Math.abs(days))} ${t.days}`);
  }
  for (const s of quote.services) if (!order.services.includes(s)) add('service', s, t.included, t.notListed, 'services');
  for (const s of order.services) if (!quote.services.includes(s)) add('service', s, t.notListed, t.included, 'services');
  if (quote.payment !== order.payment) add('payment', t.payment, quote.payment, order.payment, 'payment');
  if (quote.tax !== order.tax) add('tax', t.tax, quote.tax, order.tax, 'tax');
  const same = quote.lines.filter((l) => order.lines.some((x) => x.code === l.code && x.qty === l.qty && x.price === l.price)).length;
  return { findings: out, same, quoteTotal: total(quote), orderTotal: total(order) };
}

export function renderDoc(doc, side, lang, t, findings = []) {
  const hit = (at) => (findings.some((f) => f.at === at) ? ' class="is-diff"' : '');
  const id = (at) => `${side}-${at}`;
  const row = (at, label, value) => `<div id="${id(at)}" tabindex="-1"${hit(at)}><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  return `<article class="vs-doc" aria-label="${esc(t[side] + ' ' + doc.number)}">
  <header><span class="vs-doc-stamp">${esc(t.fictional)}</span><h3>${esc(t[side])}</h3><p>${esc(doc.number)} · ${esc(day(doc.date, lang))}</p><p>${esc(doc.from)} → ${esc(doc.to)}</p></header>
  <div class="vs-table-wrap" tabindex="0" role="region" aria-label="${esc(t.lines + ' ' + doc.number)}"><table class="vs-table vs-doc-table"><thead><tr><th scope="col">${esc(t.code)}</th><th scope="col">${esc(t.item)}</th><th scope="col">${esc(t.qty)}</th><th scope="col">${esc(t.unitPrice)}</th></tr></thead><tbody>${doc.lines
    .map((l) => `<tr id="${id(l.code)}" tabindex="-1"${hit(l.code)}><th scope="row">${esc(l.code)}</th><td>${esc(l.item)}</td><td>${l.qty}</td><td>${money(l.price, lang)}</td></tr>`)
    .join('')}</tbody></table></div>
  <dl>${row('delivery', t.delivery, esc(day(doc.delivery, lang)))}${row('services', t.services, esc(doc.services.join('; ')))}${row('payment', t.payment, esc(doc.payment))}${row('tax', t.tax, esc(doc.tax))}<div><dt>${esc(t.sum)}</dt><dd>${money(total(doc), lang)}</dd></div></dl>
</article>`;
}
