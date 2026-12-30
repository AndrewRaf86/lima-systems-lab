// Demo 1: message transcript -> structured inquiry. Fixed text rules that run in the visitor's browser.
// No network, no storage, no AI model. Pure functions, shared by the page script and the unit tests.
const CAP = "\\p{Lu}[\\p{L}'’-]+";
const CAPS = (max) => `${CAP}(?: ${CAP}){0,${max}}`;
const B = '(?<![\\p{L}\\d])';
const E = '(?![\\p{L}\\d])';
const MONTHS = {
  en: 'January|February|March|April|May|June|July|August|September|October|November|December',
  es: 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre',
};
const DAYS = { en: 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday', es: 'lunes|martes|miércoles|jueves|viernes|sábado|domingo' };
const NUMBERS = {
  en: 'two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty',
  es: 'dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta',
};
// A quantity ends at the first of these words ("two rooftop units | at our office").
const STOP = {
  en: 'a an the at in on for to by before from with and or of our my am pm starting people’s',
  es: 'el la los las un una en con para por de del a al y o que am pm mi mis nuestro nuestra desde',
};
const RULES = {
  en: {
    name: [`${B}(?:[Tt]his is|[Mm]y name is|I[’']m|I am) (${CAPS(2)})`],
    business: [`${B}(?:from|with|on behalf of) (${CAP}(?: ${CAP}){1,4})`],
    request: [`${B}(?:[Ww]e|I)(?:[’']d| would)? (?:need|want|like) ([^.?!]{6,140})`, `${B}(?:calling about|looking for|interested in|asking about) ([^.,?!]{4,140})`],
    location: [`${B}(?:in|near) (?!(?:${MONTHS.en}|${DAYS.en})${E})(${CAPS(2)})`],
    payment: [`${B}(credit cards?|checks?|invoice|financing|deposit)${E}`],
  },
  es: {
    name: [`${B}(?:[Ss]oy|[Mm]e llamo|[Mm]i nombre es|[Tt]e saluda|[Ll]es saluda) (${CAPS(2)})`],
    business: [`${B}(?:de la empresa|de parte de|de la clínica|del hotel|represento a) (${CAPS(4)})`],
    request: [`${B}(?:[Qq]uisiera|[Qq]uiero|[Nn]ecesito|[Bb]usco|[Mm]e interesa|[Nn]ecesitamos|[Qq]ueremos|[Bb]uscamos) ([^.,?!]{4,140})`],
    location: [`${B}(?:en|a|hasta|[Ss]omos de) (${CAPS(2)})`],
    payment: [`${B}([Yy]ape|[Pp]lin|transferencia|tarjeta|efectivo|factura|boleta)${E}`],
  },
};
const DATE = {
  en: `${B}(?:(?:before|(?<!come )by|on|starting|from) )?(?:(?:next |this )?(?:${DAYS.en})(?:,? (?:${MONTHS.en}) \\d{1,2})?|(?:${MONTHS.en}) \\d{1,2}(?:st|nd|rd|th)?|tomorrow|next week|next month|the end of the month)${E}`,
  es: `${B}(?:(?:antes del|para el|para|desde el|el) )?(?:(?:${DAYS.es})(?: \\d{1,2}(?: de (?:${MONTHS.es}))?)?|\\d{1,2} de (?:${MONTHS.es})|fin de mes|(?<!la )mañana|la próxima semana|este fin de semana)(?: (?:en|por) la (?:mañana|tarde|noche))?${E}`,
};
const CONTACT = '[\\w.+-]+@[\\w-]+\\.[\\w.]*\\w|\\+?\\d[\\d ().-]{6,}\\d';

export const FIELDS = ['name', 'business', 'request', 'quantity', 'date', 'location', 'contact', 'payment'];
// Fields a business normally needs before quoting. The others are shown only when they appear.
export const REQUIRED = ['name', 'request', 'quantity', 'date', 'location', 'contact'];
export const MAX_LENGTH = 1200;

// The words around a match, so a person can check where each detail came from.
function source(text, index, length) {
  const from = Math.max(0, text.lastIndexOf(' ', Math.max(0, index - 18)) + 1);
  const next = text.indexOf(' ', index + length + 14);
  const to = next === -1 ? text.length : next;
  return (from > 0 ? '…' : '') + text.slice(from, to) + (to < text.length ? '…' : '');
}
function first(text, patterns, flags = 'u') {
  for (const pattern of patterns) {
    const m = new RegExp(pattern, flags).exec(text);
    if (!m) continue;
    const value = (m[1] ?? m[0]).trim();
    return { value, source: source(text, m.index, m[0].length) };
  }
  return null;
}
function quantity(text, lang) {
  const stop = new Set(STOP[lang].split(' '));
  for (const m of text.matchAll(new RegExp(`${B}(\\d{1,5}|${NUMBERS[lang]}) (\\p{L}[\\p{L} -]*)`, 'giu'))) {
    const words = [];
    for (const w of m[2].split(' ')) {
      if (!w || stop.has(w.toLowerCase()) || words.length === 5) break;
      words.push(w);
    }
    if (words.length) {
      const value = `${m[1]} ${words.join(' ')}`;
      return { value, source: source(text, m.index, value.length) };
    }
  }
  return null;
}

export function extract(input, lang) {
  if (!Object.hasOwn(RULES, lang)) throw new RangeError('Unsupported language');
  const text = String(input ?? '').replace(/\s+/gu, ' ').trim().slice(0, MAX_LENGTH);
  const found = {};
  for (const id of ['name', 'business', 'request', 'location', 'payment']) found[id] = first(text, RULES[lang][id]);
  found.quantity = quantity(text, lang);
  found.date = first(text, [DATE[lang]], 'iu');
  found.contact = first(text, [CONTACT]);
  return { found, missing: REQUIRED.filter((id) => !found[id]) };
}

// Draft built only from what was found. It never states a price or confirms availability.
export function reply({ found, missing }, t) {
  const fill = (s, v) => s.replace('{v}', () => v);
  const lines = [found.name ? fill(t.hello, found.name.value.split(' ')[0]) : t.helloNoName, '', t.thanks];
  if (found.request) lines.push(fill(t.understood, found.request.value));
  if (found.date) lines.push(fill(t.date, found.date.value));
  if (found.payment) lines.push(fill(t.payment, found.payment.value));
  if (missing.length) lines.push('', t.ask, ...missing.map((id) => `- ${t.questions[id]}`));
  lines.push('', t.close);
  return lines.join('\n');
}
