// Demo 2: compare a quotation with a purchase order. Differences are computed, not scripted.
// A value that cannot be read (null, not a number, not a date) is never filled in: it goes to human review.
// Pure functions, shared by the static build, the page script and the unit tests.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const money = (n, lang) => new Intl.NumberFormat(lang === 'es' ? 'es-PE' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const day = (iso, lang) => new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
const isNumber = (n) => Number.isFinite(n) && n >= 0;
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d + 'T00:00:00Z'));
const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
// Null when any number is unreadable.
const total = (doc) => (doc.lines.every((l) => isNumber(l.qty) && isNumber(l.price)) ? doc.lines.reduce((sum, l) => sum + l.qty * l.price, 0) : null);
const signed = (n, text) => (n > 0 ? '+' : '−') + text;

// Each finding points at one place in each document. `at` values are the row ids used by renderDoc.
export function compare({ quote, order }, lang, t) {
  const out = [];
  const num = (n) => (isNumber(n) ? `${n}` : t.unreadable);
  const cash = (n) => (isNumber(n) ? money(n, lang) : t.unreadable);
  const date = (d) => (isDay(d) ? day(d, lang) : t.unreadable);
  const text = (s) => (s ? s : t.unreadable);
  const add = (type, title, q, o, at, note = '', unclear = false) => out.push({ id: `${type}-${out.length + 1}`, type, title, quote: q, order: o, at, note, unclear });
  const lines = (doc, code) => doc.lines.filter((l) => l.code === code);
  let unchanged = 0;
  for (const code of new Set([...quote.lines, ...order.lines].map((x) => x.code))) {
    const [ql, ol] = [lines(quote, code), lines(order, code)];
    const [l, m] = [ql[0], ol[0]];
    const item = (l || m).item;
    // The same code twice: there is no safe way to know which line goes with which.
    if (ql.length > 1 || ol.length > 1) {
      const show = (x) => (x.length > 1 ? t.repeated.replace('{n}', x.length) : x.length ? num(x[0].qty) : t.notListed);
      add('item', item, show(ql), show(ol), code, '', true);
      continue;
    }
    if (!l || !m) {
      add('item', item, l ? num(l.qty) : t.notListed, m ? num(m.qty) : t.notListed, code, '', !isNumber((l || m).qty));
      continue;
    }
    if (l.qty === m.qty && l.price === m.price && isNumber(l.qty) && isNumber(l.price) && same(l.item, m.item)) unchanged++;
    if (!same(l.item, m.item)) add('item', item, l.item, m.item, code);
    if (!isNumber(l.qty) || !isNumber(m.qty)) add('quantity', item, num(l.qty), num(m.qty), code, '', true);
    else if (m.qty !== l.qty) add('quantity', item, `${l.qty}`, `${m.qty}`, code, signed(m.qty - l.qty, Math.abs(m.qty - l.qty)));
    if (!isNumber(l.price) || !isNumber(m.price)) add('price', item, cash(l.price), cash(m.price), code, '', true);
    else if (m.price !== l.price) add('price', item, cash(l.price), cash(m.price), code, `${signed(m.price - l.price, money(Math.abs(m.price - l.price), lang))} ${t.perUnit}`);
  }
  if (!isDay(quote.delivery) || !isDay(order.delivery)) add('date', t.delivery, date(quote.delivery), date(order.delivery), 'delivery', '', true);
  else if (quote.delivery !== order.delivery) {
    const days = Math.round((Date.parse(order.delivery) - Date.parse(quote.delivery)) / 864e5);
    add('date', t.delivery, day(quote.delivery, lang), day(order.delivery, lang), 'delivery', `${signed(days, Math.abs(days))} ${t.days}`);
  }
  for (const s of quote.services) if (!order.services.some((x) => same(x, s))) add('service', s, t.included, t.notListed, 'services');
  for (const s of order.services) if (!quote.services.some((x) => same(x, s))) add('service', s, t.notListed, t.included, 'services');
  for (const k of ['payment', 'tax']) {
    const clear = quote[k] && order[k];
    if (!clear || !same(quote[k], order[k])) add(k, t[k], text(quote[k]), text(order[k]), k, '', !clear);
  }
  return { findings: out, same: unchanged, quoteTotal: total(quote), orderTotal: total(order) };
}

export function renderDoc(doc, side, lang, t, findings = []) {
  const hit = (at) => (findings.some((f) => f.at === at) ? ' class="is-diff"' : '');
  const id = (at) => `${side}-${at}`;
  const row = (at, label, value) => `<div id="${id(at)}" tabindex="-1"${hit(at)}><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  return `<article class="vs-doc" aria-label="${esc(t[side] + ' ' + doc.number)}">
  <header><span class="vs-doc-stamp">${esc(t.fictional)}</span><h3>${esc(t[side])}</h3><p>${esc(doc.number)} · ${esc(day(doc.date, lang))}</p><p>${esc(doc.from)} → ${esc(doc.to)}</p></header>
  <div class="vs-table-wrap" tabindex="0" role="region" aria-label="${esc(t.lines + ' ' + doc.number)}"><table class="vs-table vs-doc-table"><thead><tr><th scope="col">${esc(t.code)}</th><th scope="col">${esc(t.item)}</th><th scope="col">${esc(t.qty)}</th><th scope="col">${esc(t.unitPrice)}</th></tr></thead><tbody>${doc.lines
    .map((l) => `<tr id="${id(l.code)}" tabindex="-1"${hit(l.code)}><th scope="row">${esc(l.code)}</th><td>${esc(l.item)}</td><td>${isNumber(l.qty) ? l.qty : esc(t.unreadable)}</td><td>${isNumber(l.price) ? money(l.price, lang) : esc(t.unreadable)}</td></tr>`)
    .join('')}</tbody></table></div>
  <dl>${row('delivery', t.delivery, esc(isDay(doc.delivery) ? day(doc.delivery, lang) : t.unreadable))}${row('services', t.services, esc(doc.services.join('; ')))}${row('payment', t.payment, esc(doc.payment || t.unreadable))}${row('tax', t.tax, esc(doc.tax || t.unreadable))}<div><dt>${esc(t.sum)}</dt><dd>${total(doc) === null ? esc(t.unreadable) : money(total(doc), lang)}</dd></div></dl>
</article>`;
}
