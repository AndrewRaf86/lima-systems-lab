// Page behaviour for /demostraciones/ and /en/demos/. Nothing typed here is sent or stored.
// Analytics only learns that a demo started or finished (ls:demo event), never its content.
import { FIELDS, REQUIRED, extract, reply } from './voice.mjs';
import { compare, money, renderDoc } from './docs.mjs';

const lang = document.documentElement.lang.startsWith('es') ? 'es' : 'en';
const data = JSON.parse(document.getElementById('demo-data').textContent);
const seen = new Set();
function track(demo, step) {
  if (seen.has(demo + step)) return;
  seen.add(demo + step);
  document.dispatchEvent(new CustomEvent('ls:demo', { detail: { demo, step } }));
}
const el = (tag, props = {}, ...children) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
};
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function voiceDemo(root) {
  const t = data.voice;
  const $ = (s) => root.querySelector(s);
  const input = $('textarea[data-transcript]');
  const result = $('[data-result]');
  const draft = $('textarea[data-draft]');
  const ok = $('[data-approve]');
  const copy = $('[data-copy]');
  const status = $('[data-status]');
  const listen = $('[data-listen]');
  const reset = () => {
    result.hidden = true;
    ok.checked = false;
    copy.disabled = true;
    status.textContent = '';
  };
  const stop = () => {
    globalThis.speechSynthesis?.cancel();
    listen.textContent = t.listen;
  };
  root.addEventListener('change', ({ target }) => {
    if (target.name !== 'voice-sample') return;
    stop();
    input.value = t.samples[Number(target.value)].text;
    reset();
    track('voice', 'start');
  });
  input.addEventListener('input', () => {
    reset();
    track('voice', 'start');
  });
  $('[data-run]').addEventListener('click', () => {
    track('voice', 'start');
    if (!input.value.trim()) {
      reset();
      $('[data-error]').textContent = t.empty;
      input.focus();
      return;
    }
    $('[data-error]').textContent = '';
    const r = extract(input.value, lang);
    $('[data-rows]').replaceChildren(
      ...FIELDS.filter((id) => r.found[id]).map((id) =>
        el('tr', {}, el('th', { scope: 'row', textContent: t.fields[id] }), el('td', {}, el('span', { textContent: r.found[id].value }), ...(r.found[id].review ? [el('strong', { className: 'vs-review', textContent: t.review })] : [])), el('td', { textContent: `“${r.found[id].source}”` }))
      )
    );
    $('[data-table]').hidden = !FIELDS.some((id) => r.found[id]);
    $('[data-alert]').hidden = !r.alert;
    $('[data-alert]').textContent = r.alert ? t.alerts[r.alert] : '';
    const open = REQUIRED.filter((id) => r.missing.includes(id) || r.unclear.includes(id));
    const list = (ids, text, none) => (ids.length ? ids : [null]).map((id) => el('li', { textContent: id ? text(id) : none }));
    const why = (id) => `${t.fields[id]}: ${r.found[id] ? t.reasons[r.found[id].review] : t.notFound}`;
    $('[data-missing]').replaceChildren(...list(FIELDS.filter((id) => r.missing.includes(id) || r.unclear.includes(id)), why, t.nothingMissing));
    $('[data-questions]').replaceChildren(...list(r.alert ? [] : open, (id) => t.reply.questions[id], r.alert ? t.readFirst : t.noQuestions));
    draft.value = reply(r, t.reply);
    ok.checked = false;
    copy.disabled = true;
    status.textContent = '';
    result.hidden = false;
    $('[data-result-title]').focus();
  });
  // Any edit after approval needs a new approval.
  draft.addEventListener('input', () => {
    ok.checked = false;
    copy.disabled = true;
    status.textContent = '';
  });
  ok.addEventListener('change', () => {
    copy.disabled = !ok.checked;
    status.textContent = ok.checked ? t.approved : '';
    if (ok.checked) track('voice', 'complete');
  });
  copy.addEventListener('click', async () => {
    status.textContent = (await copyText(draft.value)) ? t.copied : t.copyFallback;
  });
  // Read a sample aloud only with a voice installed on this device, so no text leaves the browser.
  const synth = globalThis.speechSynthesis;
  const voice = () => synth?.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(lang));
  const showListen = () => {
    listen.hidden = !voice();
  };
  if (synth) {
    showListen();
    synth.addEventListener?.('voiceschanged', showListen);
    listen.addEventListener('click', () => {
      if (synth.speaking) return stop();
      const u = new SpeechSynthesisUtterance(input.value);
      u.voice = voice();
      u.lang = u.voice.lang;
      u.onend = stop;
      u.onerror = stop;
      listen.textContent = t.stop;
      synth.speak(u);
      track('voice', 'start');
    });
    addEventListener('pagehide', () => synth.cancel());
  }
}

function docsDemo(root) {
  const t = data.docs;
  const $ = (s) => root.querySelector(s);
  const pair = $('[data-docs]');
  const result = $('[data-result]');
  let current = t.scenarios[0];
  const draw = (findings) => {
    pair.innerHTML = ['quote', 'order'].map((side) => renderDoc(current[side], side, lang, t.ui, findings)).join('');
  };
  root.addEventListener('change', ({ target }) => {
    if (target.name !== 'docs-sample') return;
    current = t.scenarios[Number(target.value)];
    draw([]);
    result.hidden = true;
    track('docs', 'start');
  });
  $('[data-run]').addEventListener('click', () => {
    track('docs', 'start');
    const r = compare(current, lang, t.ui);
    const decided = new Map();
    draw(r.findings);
    const status = $('[data-status]');
    const summary = $('[data-summary]');
    const update = () => {
      status.textContent = t.progress.replace('{n}', decided.size).replace('{t}', r.findings.length);
      const done = decided.size === r.findings.length;
      summary.hidden = !done;
      if (!done) return;
      const ask = r.findings.filter((f) => decided.get(f.id) === 'ask');
      $('[data-summary-text]').textContent = ask.length ? t.summaryAsk.replace('{n}', ask.length) : t.summaryNone;
      $('[data-summary-list]').replaceChildren(...ask.map((f) => el('li', { textContent: `${t.ui.types[f.type]} · ${f.title}: ${f.quote} → ${f.order}` })));
      track('docs', 'complete');
    };
    const ref = (side, f) => {
      const a = el('a', { href: `#${side}-${f.at}`, textContent: `${current[side].number} · ${t.ui.places[f.at] || `${t.ui.line} ${f.at}`}` });
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const row = document.getElementById(`${side}-${f.at}`);
        row.scrollIntoView({ block: 'center' });
        row.focus({ preventScroll: true });
      });
      return a;
    };
    $('[data-findings]').replaceChildren(
      ...r.findings.map((f) => {
        const buttons = (f.unclear ? ['ask'] : ['ask', 'accept']).map((k) => {
          const b = el('button', { type: 'button', className: 'vs-chip', textContent: t[k] });
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-label', `${t[k]}: ${t.ui.types[f.type]}, ${f.title}`);
          b.addEventListener('click', () => {
            decided.set(f.id, k);
            buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            update();
          });
          return b;
        });
        const cell = (side) => el('div', {}, el('span', { className: 'vs-mono', textContent: t.ui[side] }), el('strong', { textContent: f[side] }), ref(side, f));
        return el(
          'li',
          { className: 'vs-finding' },
          el('div', { className: 'vs-finding-head' }, el('span', { className: 'vs-mono vs-vermilion-text', textContent: t.ui.types[f.type] }), el('h4', { textContent: f.title }), ...(f.note ? [el('span', { className: 'vs-small', textContent: f.note })] : [])),
          el('div', { className: 'vs-finding-pair' }, cell('quote'), cell('order')),
          el('div', { className: 'vs-chips' }, ...buttons)
        );
      })
    );
    const diff = r.orderTotal - r.quoteTotal;
    const noTotals = r.quoteTotal === null || r.orderTotal === null;
    $('[data-totals]').textContent = noTotals ? t.noTotals.replace('{same}', r.same) : t.totals
      .replace('{q}', money(r.quoteTotal, lang))
      .replace('{o}', money(r.orderTotal, lang))
      .replace('{d}', (diff > 0 ? '+' : diff < 0 ? '−' : '') + money(Math.abs(diff), lang))
      .replace('{same}', r.same) + (r.findings.some((f) => f.type === 'tax') ? ` ${t.taxWarning}` : '');
    $('[data-result-title]').textContent = t.resultTitle.replace('{n}', r.findings.length);
    result.hidden = false;
    update();
    $('[data-result-title]').focus();
  });
}

for (const [name, init] of [['voice', voiceDemo], ['docs', docsDemo]]) {
  const root = document.querySelector(`[data-demo="${name}"]`);
  if (root) {
    init(root);
    root.querySelectorAll('[data-run]').forEach((b) => (b.disabled = false));
  }
}
