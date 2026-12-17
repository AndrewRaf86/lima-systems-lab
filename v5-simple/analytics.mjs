// First-party preference only until opt-in. Never send message text, form values or contact targets.
const id = 'G-XSRCZKJMWM';
const key = 'ls-analytics-v1';
const es = document.documentElement.lang.startsWith('es');
const button = (text, fn) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.style.cssText = 'background:#fff;color:#171717;border:1px solid currentColor;padding:8px 12px;cursor:pointer;font:inherit';
  b.onclick = fn;
  return b;
};
function setup() {
  if (location.hostname !== 'limasystems.digital' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  let choice;
  try { choice = localStorage.getItem(key); } catch { return; }
  const panel = document.createElement('aside');
  panel.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;background:#fff;color:#171717;padding:14px;border:1px solid;max-width:min(410px,calc(100vw - 24px));box-sizing:border-box;font:14px/1.4 system-ui;max-height:45vh;overflow:auto';
  const label = es ? 'Preferencias de cookies' : 'Cookie settings';
  panel.setAttribute('aria-label',label);
  panel.textContent = es
    ? '¿Permites que Lima Systems use cookies de Google Analytics para medir visitas, fuentes y clics? Puedes cambiar tu elección al pie de la página.'
    : 'Allow Lima Systems to use Google Analytics cookies to measure visits, traffic sources and clicks? Change your choice in the footer.';
  function decide(next) {
    try { localStorage.setItem(key,next); } catch { panel.remove(); return; }
    panel.remove();
    if (choice === 'yes' && next === 'no') {
      window['ga-disable-'+id] = true;
      for (const cookie of ['_ga','_ga_'+id.slice(2)]) {
        document.cookie = cookie+'=; Max-Age=0; path=/; domain=limasystems.digital; Secure';
      }
      location.reload();
    }
    if (choice !== 'yes' && next === 'yes') start();
    choice = next;
  }
  const controls = document.createElement('div');
  controls.style.cssText='display:flex;gap:10px;margin-top:10px';
  controls.append(button(es?'Aceptar':'Accept',()=>decide('yes')),button(es?'Rechazar':'Reject',()=>decide('no')));
  panel.append(controls);
  const show = () => document.body.append(panel);
  const manage = button(label,()=>{show();controls.firstChild.focus()});
  manage.style.cssText='background:none;color:inherit;border:0;text-decoration:underline;cursor:pointer;font:14px system-ui;margin:8px 5%';
  document.querySelector('footer')?.append(manage);
  if (!choice) show();
  if (choice === 'yes') start();
}
function start() {
  const q = window.dataLayer = window.dataLayer || [];
  function tag(){ q.push(arguments); }
  // Every event carries only the page language and market (PE, US or general). Never form values, message text or contact targets.
  const market = () => ['PE','US'].includes(document.querySelector('main')?.dataset.market) ? document.querySelector('main').dataset.market : 'general';
  const emit = (name,params={}) => tag('event',name,{...params,language:es?'es':'en',market:market()});
  let ref;
  try { ref = new URL(document.referrer); } catch {}
  const hosts = {'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt','perplexity.ai':'perplexity','gemini.google.com':'gemini','copilot.microsoft.com':'copilot','claude.ai':'claude'};
  const identify = h => Object.entries(hosts).find(([k])=>h===k || h.endsWith('.'+k))?.[1];
  const source = (new URLSearchParams(location.search).get('utm_source')||'').toLowerCase();
  const ai = identify(ref?.hostname||'') || hosts[source] || (Object.values(hosts).includes(source) ? source : '');
  const config = {
    page_location: location.origin+location.pathname, page_referrer:ref?.origin||'',
    allow_google_signals:false, allow_ad_personalization_signals:false,
    cookie_expires:7776000, cookie_update:false, send_page_view:false
  };
  if(ai) Object.assign(config,{campaign_source:ai,campaign_medium:'referral'});
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  tag('js',new Date());
  tag('config',id,config);
  emit('page_view');
  if(ai) emit('ai_referral',{ai_source:ai});
  const script = document.createElement('script');
  script.async=true;
  script.referrerPolicy='origin';
  script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(script);
  let started = false;
  let complete = false;
  const touched = new Set();
  function begin(){
    if(!started) emit('assessment_start');
    started=true;
  }
  function finish(){
    begin();
    if(!complete) emit('assessment_complete');
    complete=true;
  }
  document.addEventListener('change',({target})=>{
    if(target.closest('[data-assess]') && ['goal','audience'].includes(target.name)){
      begin();
      touched.add(target.name);
    }
    if(touched.size===2) finish();
  });
  document.addEventListener('click',({target})=>{
    if(target.closest('[data-assess] [data-copy], [data-assess] [data-send]')) finish();
    const link=target.closest('a[href]');
    if(!link) return;
    if(link.origin===location.origin && ['/revision-gratuita/','/en/free-review/'].includes(link.pathname)) emit('free_review_cta_click');
    if(link.hostname==='wa.me' || link.hostname==='api.whatsapp.com') emit('whatsapp_click');
    else if(link.protocol==='mailto:') emit('email_click');
    else if(link.protocol==='tel:') emit('phone_click');
  },true);
}
setup();
