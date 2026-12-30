// Demo 1: message transcript -> structured inquiry. Fixed text rules that run in the visitor's browser.
// No network, no storage, no AI model. Pure functions, shared by the page script and the unit tests.
// Principle: when a detail is not clear, it is marked for human review. It is never guessed or used in the draft.
const CAP = "\\p{Lu}[\\p{L}'’-]+";
const CAPS = (max) => `${CAP}(?: ${CAP}){0,${max}}`;
const FIRM = `${CAP}(?:(?: &)? ${CAP}){0,4}`;
const B = '(?<![\\p{L}\\d])';
const E = '(?![\\p{L}\\d])';
const MONTHS = {
  en: 'January|February|March|April|May|June|July|August|September|October|November|December',
  es: 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre',
};
const DAYS = { en: 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday', es: 'lunes|martes|miércoles|jueves|viernes|sábado|domingo' };
const NUMBERS = {
  en: 'two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|eighty',
  es: 'dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|ochenta|cien',
};
const DIGITS = '\\d{1,3}(?:[.,]\\d{3})+|\\d{1,5}';
// A quantity ends at the first of these words ("two rooftop units | at our office").
const STOP = {
  en: `a an the at in on for to by before from with and or of our my am pm starting people’s asap please but today tomorrow next this maybe more is are ${DAYS.en}`.toLowerCase().replace(/\|/g, ' '),
  es: `el la los las un una en con para por de del a al y o que am pm mi mis nuestro nuestra desde pa xfa porfa pero mañana hoy ya mejor es son ${DAYS.es}`.replace(/\|/g, ' '),
};
// Numbers that describe something other than what is being ordered.
const NOT_QUANTITY = {
  en: /^(?:dollars?|bucks|usd|percent|years?|employees|minutes|times|locations|am|pm)$/iu,
  es: /^(?:soles|lucas|dólares|dolares|por ciento|años|empleados|trabajadores|minutos|veces|sedes|locales)$/iu,
};
// Capitalized words that follow "I'm" or "soy" without being a name.
const NOT_NAME = {
  en: /^(?:\p{L}+(?:ing|ed)|Good|Fine|Urgent|Sorry|Sure|Glad|Happy|Just|Not|Very|The|From|In|At|Owner|Manager)$/u,
  es: /^(?:Dueñ[oa]|Client[ea]|Encargad[oa]|Gerente|Administrador[a]?|Propietari[oa]|Nuev[oa]|De|La|El|Un|Una)$/u,
};
const NOT_PLACE = /^(?:Navidad|Año|Semana|Fiestas|Google|WhatsApp|Whatsapp|Instagram|Facebook|Christmas|Thanksgiving|English|Spanish|Español|Inglés|Easter)/u;
const FIRM_WORD = /(?:Inc|LLC|Co|Corp|Company|Services|Group|Sons|Rentals|Supply|Dental|Clinic|Construction|Mechanical|Builders|Properties|Restaurant|Hotel)\b/u;
const RULES = {
  en: {
    name: `${B}(?:[Tt]his is|[Mm]y name is|I[’']m|I am) (${CAPS(3)})`,
    looseName: `${B}[Mm]y name is (\\p{Ll}[\\p{L}'’-]+)`,
    business: `${B}(?:[Tt]his is|[Mm]y name is|I[’']m|I am) ${CAPS(2)},? (?:from|with|at) (${FIRM})`,
    request: `${B}(?:(?:[Ww]e|I)(?:(?:[’']d| would) (?:need|want|like)| need| want)|(?:^|[,.] ?)[Nn]eed|calling about|[Ll]ooking for|interested in|asking about) (?!(?:it|that|this|them)${E})([^.?!]{4,})`,
    location: `${B}(?:in|near) (?!(?:${MONTHS.en}|${DAYS.en})${E})(${CAPS(2)})`,
    payment: `${B}(credit cards?|checks?|invoice|financing|deposit)${E}`,
  },
  es: {
    name: `${B}(?:[Ss]oy|[Mm]e llamo|[Mm]i nombre es|(?:[Tt]e|[Ll]es?) (?:saluda|escribe)|[Hh]abla) (?:(?:el señor|la señora|la señorita) )?(${CAPS(4)})`,
    looseName: `${B}(?:[Mm]e llamo|[Mm]i nombre es|(?:[Tt]e|[Ll]es?) saluda) (\\p{Ll}[\\p{L}'’-]+)`,
    business: `${B}(?:de la empresa|de parte de|de la clínica|del hotel|represento a) (${FIRM})`,
    request: `${B}(?:[Qq]uisiera(?:mos)?|[Qq]uiero|[Kk]iero|[Nn]ecesito|[Bb]usco|[Mm]e interesa|[Mm]e gustaría|[Nn]ecesitamos|[Qq]ueremos|[Bb]uscamos) ([^.?!]{4,})`,
    location: `${B}(?:(?:en|somos de|soy de|estoy por|estamos por|hasta)|(?:del|desde el) \\p{Ll}+ a|(?:de|desde)(?= ${CAPS(2)} (?:al?|hasta)${E})) (${CAPS(2)})`,
    payment: `${B}([Yy]ape|[Pp]lin|transferencia|tarjeta|efectivo|factura|boleta)${E}`,
  },
};
const DATE = {
  en: `${B}(?:(?:before|(?<!come )by|on|starting|from|until) )?(?:(?:next |this )?(?:${DAYS.en})(?:,? (?:${MONTHS.en}) \\d{1,2})?|(?:${MONTHS.en}) \\d{1,2}(?:st|nd|rd|th)?|today|tonight|tomorrow|next week|next month|the end of the month)${E}`,
  es: `${B}(?:(?:antes del|para el|para|pa el|desde el|hasta el|el) )?(?:(?:${DAYS.es})(?: \\d{1,2}(?: de (?:${MONTHS.es}))?)?|\\d{1,2} de (?:${MONTHS.es})|fin de mes|hoy|(?<!(?:la|esta) )mañana|la próxima semana|este fin de semana)(?: (?:en|por) la (?:mañana|tarde|noche))?${E}`,
};
// Dates that a person has to pin down: "in March", "14/02" (day and month order differ by country).
const LOOSE_DATE = {
  en: `${B}(?:(?:in|by|early|late) (?:${MONTHS.en})(?! (?:\\d|\\p{Lu}))|\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?)${E}`,
  es: `${B}(?:(?:en|para|a fines de|a inicios de) (?:${MONTHS.es})|\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?)${E}`,
};
const CONTACT = '[\\w.+-]+@[\\w-]+\\.[\\w.]*\\w|\\+?\\d[\\d ().-]{6,}\\d';
const ID_BEFORE = /(?:RUC|DNI|pedido|orden|order|invoice|factura|boleta|cuenta|account|c[oó]digo|code|tracking)[^.,;]{0,20}$/iu;
const GROUPED = {
  en: `${B}((?:a )?(?:half (?:a )?dozen|dozen|couple(?: of)?|few|hundred)(?: \\p{L}+)?)${E}`,
  es: `${B}((?:medi[oa] |un |una |un par de )?(?:docena|millar|ciento|par)(?: de \\p{L}+)?)${E}`,
};
const VAGUE = {
  en: new RegExp(`${B}(?:maybe|around|approximately|roughly|or so|more or less|(?:about|or|to) (?:\\d|(?:${NUMBERS.en})${E}))`, 'iu'),
  es: new RegExp(`${B}(?:unos|unas|aprox\\p{L}*|más o menos|mas o menos|quizás?|tal vez|(?:como|o|a) (?:\\d|(?:${NUMBERS.es})${E}))`, 'iu'),
};
// Changes, cancellations and negations turn the meaning around, so the whole message goes to a person.
// "It is not working" describes a fault and does not count.
const TURNS = {
  en: /(?<!\p{L})(?:not (?!(?:working|cooling|heating|starting|turning|draining|running))|(?:don|didn|isn|aren|won|can)[’']?t (?!(?:work|cool|heat|start|turn|drain|run))|no longer|anymore|never|nothing|cancel\p{L}*|instead|wrong|refund|complain\p{L}*|chang(?:e|ed) my)/iu,
  es: /(?<!\p{L})(?:no (?!(?:funciona|enfr[ií]a|calienta|prende|enciende|sirve))|ya no|nunca|nada|nadie|tampoco|cancel\p{L}*|anul\p{L}*|en vez|mejor que|cambiar (?:mi|el) pedido|reclamo|queja|devoluci[oó]n|lleg[oó] mal)/iu,
};
const TELLS = {
  en: /(?<!\p{L})(?:the|and|need|we|you|for|with|please|is|my|have|hi|hello)(?!\p{L})/giu,
  es: /(?<!\p{L})(?:el|la|los|para|necesito|quiero|quisiera|hola|con|por|una|mi|que|buenas)(?!\p{L})/giu,
};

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
function all(text, pattern, flags = 'u') {
  return [...text.matchAll(new RegExp(pattern, 'g' + flags))].map((m) => ({ value: (m[1] ?? m[0]).trim(), index: m.index, source: source(text, m.index, m[0].length) }));
}
// One clear match is a finding. Several different ones are shown together for a person to choose.
function settle(matches, review = '') {
  const values = [...new Map(matches.map((m) => [m.value.toLowerCase(), m.value])).values()];
  if (!values.length) return null;
  return { value: values.slice(0, 4).join(' / '), source: matches[0].source, review: review || (values.length > 1 ? 'several' : '') };
}
function quantities(text, lang) {
  const stop = new Set(STOP[lang].split(' '));
  const out = [];
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}\\d.,/-])(${DIGITS}|${NUMBERS[lang]})(?= (\\p{L}[\\p{L} -]{0,80}))`, 'giu'))) {
    const words = [];
    for (const w of m[2].split(' ')) {
      if (!w || stop.has(w.toLowerCase()) || words.length === 5) break;
      words.push(w);
    }
    if (!words.length || NOT_QUANTITY[lang].test(words[0])) continue;
    const value = `${m[1]} ${words.join(' ')}`;
    out.push({ value, source: source(text, m.index, value.length) });
  }
  return out;
}
function contacts(text) {
  return all(text, CONTACT).filter((m) => !ID_BEFORE.test(text.slice(0, m.index)));
}
// Peruvian mobile or US number, with or without country code. Anything else needs checking.
function plausible(value) {
  if (value.includes('@')) return true;
  const n = value.replace(/\D/g, '');
  return /^(?:(?:51)?9\d{8}|1?[2-9]\d{9})$/.test(n) && !/(\d)\1{6}/.test(n);
}
function requests(text, pattern) {
  return all(text, pattern).map((m) => {
    if (m.value.length <= 160) return m;
    return { ...m, value: m.value.slice(0, m.value.lastIndexOf(' ', 160)) + '…', long: true };
  });
}

export function extract(input, lang) {
  if (!Object.hasOwn(RULES, lang)) throw new RangeError('Unsupported language');
  const text = String(input ?? '').replace(/\s+/gu, ' ').trim().slice(0, MAX_LENGTH);
  const R = RULES[lang];
  const vague = VAGUE[lang].test(text) ? 'vague' : '';
  const found = {};
  found.name = settle(all(text, R.name).filter((m) => !NOT_NAME[lang].test(m.value.split(' ')[0]))) || settle(all(text, R.looseName), 'vague');
  found.business = settle(all(text, R.business));
  // "Sarah from San Diego" can be a company or a city.
  if (found.business && lang === 'en' && !FIRM_WORD.test(found.business.value)) found.business.review ||= 'vague';
  const asked = requests(text, R.request);
  found.request = settle(asked, asked.some((m) => m.long) ? 'vague' : '');
  const grouped = all(text, GROUPED[lang], 'iu');
  found.quantity = settle([...quantities(text, lang), ...grouped], grouped.length ? 'vague' : vague);
  const dates = all(text, DATE[lang], 'iu');
  const loose = all(text, LOOSE_DATE[lang], 'iu');
  found.date = settle([...dates, ...loose], loose.length ? 'vague' : '');
  found.location = settle(all(text, R.location).filter((m) => !NOT_PLACE.test(m.value)));
  const reach = contacts(text);
  found.contact = settle(reach, reach.some((m) => !plausible(m.value)) ? 'vague' : '');
  // Asking about two ways to pay is clear; both are listed.
  found.payment = settle(all(text, R.payment));
  if (found.payment) found.payment.review = '';

  // Reasons to hand the whole message to a person.
  const other = lang === 'es' ? 'en' : 'es';
  const count = (l) => (text.match(TELLS[l]) || []).length;
  let alert = '';
  if (count(other) >= 2 && count(other) > count(lang)) alert = 'language';
  else if (TURNS[lang].test(text)) alert = 'turn';
  else if (!FIELDS.some((id) => found[id])) alert = 'nothing';
  if (alert) for (const id of FIELDS) if (found[id]) found[id].review ||= alert;
  return { found, alert, missing: REQUIRED.filter((id) => !found[id]), unclear: FIELDS.filter((id) => found[id]?.review) };
}

// Draft built only from clear details. Unclear ones become questions. It never states a price or confirms availability.
export function reply({ found, alert, missing, unclear }, t) {
  const fill = (s, v) => s.replace('{v}', () => v);
  const clear = (id) => (found[id] && !found[id].review ? found[id].value : '');
  const lines = [clear('name') ? fill(t.hello, clear('name').split(' ')[0]) : t.helloNoName, '', t.thanks];
  // The message could not be understood well enough to answer it: only acknowledge it.
  if (alert) return [...lines, t.hold].join('\n');
  if (clear('request')) lines.push(fill(t.understood, clear('request')));
  if (clear('date')) lines.push(fill(t.date, clear('date')));
  if (found.payment) lines.push(fill(t.payment, found.payment.value));
  const ask = REQUIRED.filter((id) => missing.includes(id) || unclear.includes(id));
  if (ask.length) lines.push('', t.ask, ...ask.map((id) => `- ${t.questions[id]}`));
  lines.push('', t.close);
  return lines.join('\n');
}
