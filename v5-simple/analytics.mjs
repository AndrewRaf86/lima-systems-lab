// First-party preference only until opt-in. Never send message text, form values or contact targets.
const id = 'G-XSRCZKJMWM';
// v2 asks about a wider scope than v1. An earlier "yes" does not cover it, so those visitors are asked again.
// An earlier "no" still counts and is carried over without asking.
const key = 'ls-analytics-v2';
const oldKey = 'ls-analytics-v1';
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
  try {
    choice = localStorage.getItem(key);
    if (!choice && localStorage.getItem(oldKey) === 'no') {
      choice = 'no';
      localStorage.setItem(key,'no');
    }
  } catch { return; }
  const panel = document.createElement('aside');
  panel.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;background:#fff;color:#171717;padding:14px;border:1px solid;max-width:min(410px,calc(100vw - 24px));box-sizing:border-box;font:14px/1.4 system-ui;max-height:45vh;overflow:auto';
  const label = es ? 'Preferencias de cookies' : 'Cookie settings';
  panel.setAttribute('aria-label',label);
  panel.textContent = es
    ? '¿Permites que Lima Systems use cookies de Google Analytics para medir visitas, procedencia, clics y uso de las páginas y demostraciones? Puedes cambiar tu elección al pie de la página.'
    : 'Allow Lima Systems to use Google Analytics cookies to measure visits, traffic sources, clicks and use of pages and demos? Change your choice in the footer.';
  function decide(next) {
    try { localStorage.setItem(key,next); localStorage.removeItem(oldKey); } catch { panel.remove(); return; }
    panel.remove();
    if (next === 'no') {
      // Also clears cookies left from an earlier acceptance.
      window['ga-disable-'+id] = true;
      for (const cookie of ['_ga','_ga_'+id.slice(2)]) {
        document.cookie = cookie+'=; Max-Age=0; path=/; domain=limasystems.digital; Secure';
      }
      if (choice === 'yes') location.reload();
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
  // Google's script starts itself with the property's own settings and ignores a `config` command: it would send the
  // full address, a second page view and one-year cookies. So it stays disabled until it has started, our values
  // are applied with `set`, and events wait here until then.
  let waiting = [];
  const emit = (name,params={}) => {
    const event = ['event',name,{...params,language:es?'es':'en',market:market()}];
    if(waiting) waiting.push(event); else tag(...event);
  };
  let ref;
  try { ref = new URL(document.referrer); } catch {}
  const hosts = {'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt','perplexity.ai':'perplexity','gemini.google.com':'gemini','copilot.microsoft.com':'copilot','claude.ai':'claude'};
  const identify = h => Object.entries(hosts).find(([k])=>h===k || h.endsWith('.'+k))?.[1];
  // page_location drops the query string, so campaign tags are passed on explicitly. Only short tag-like
  // values are accepted: an email address, a phone number or free text placed in a link is discarded.
  const query = new URLSearchParams(location.search);
  const tagValue = name => {
    const v = (query.get(name)||'').trim().toLowerCase();
    return /^[a-z0-9][a-z0-9_.-]{0,39}$/.test(v) && (v.match(/\d/g)||[]).length<7 ? v : '';
  };
  const source = tagValue('utm_source');
  const ai = identify(ref?.hostname||'') || hosts[source] || (Object.values(hosts).includes(source) ? source : '');
  const settings = {
    page_location: location.origin+location.pathname, page_referrer:ref?.origin||'',
    allow_google_signals:false, allow_ad_personalization_signals:false,
    cookie_expires:7776000, cookie_update:false
  };
  if(source) {
    settings.campaign_source=source;
    settings.campaign_medium=tagValue('utm_medium')||'referral';
    if(tagValue('utm_campaign')) settings.campaign_name=tagValue('utm_campaign');
  }
  if(ai) Object.assign(settings,{campaign_source:ai,campaign_medium:'referral'});
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  tag('js',new Date());
  tag('set',settings);
  // The campaign is already read above. Without its query string the address cannot carry anything typed or personal.
  window['ga-disable-'+id] = true;
  if(location.search) history.replaceState(history.state,'',location.pathname+location.hash);
  emit('page_view');
  if(ai) emit('ai_referral',{ai_source:ai});
  const script = document.createElement('script');
  script.async=true;
  script.referrerPolicy='origin';
  script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  script.onload = () => setTimeout(()=>{
    let allowed;
    try { allowed = localStorage.getItem(key)==='yes'; } catch {}
    if(!allowed) return;
    window['ga-disable-'+id] = false;
    const events = waiting;
    waiting = null;
    events.forEach(event=>tag(...event));
  },300);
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
  // Demos report only which demo and whether it started or finished.
  const demo = (name,step) => {
    if(['voice','docs','dental'].includes(name) && ['start','complete'].includes(step)) emit('demo_'+step,{demo:name});
  };
  document.addEventListener('ls:demo',({detail})=>demo(detail?.demo,detail?.step));
  // Service engagement: once per page, after 30 visible seconds and half of the page scrolled.
  const service = document.querySelector('main')?.dataset.service;
  if(/^[a-z]{2,20}$/.test(service||'')) {
    let seconds = 0;
    let deep = false;
    const timer = setInterval(()=>{ if(!document.hidden) seconds++; check(); },1000);
    const scrolled = () => { if((scrollY+innerHeight)/document.documentElement.scrollHeight>=.5) deep=true; check(); };
    const check = () => {
      if(seconds<30 || !deep) return;
      clearInterval(timer);
      removeEventListener('scroll',scrolled);
      emit('service_engagement',{service});
    };
    addEventListener('scroll',scrolled,{passive:true});
  }
  // Contact links carry a prefilled message or an address. Google's own script can record the full address of
  // outbound links, so those clicks stop here: the link still opens, but no later listener sees it.
  const contact = target => {
    const link = target.closest?.('a[href]');
    return link && (['wa.me','api.whatsapp.com'].includes(link.hostname) ? 'whatsapp' : {'mailto:':'email','tel:':'phone'}[link.protocol]);
  };
  document.addEventListener('auxclick',event=>{ if(contact(event.target)) event.stopImmediatePropagation(); },true);
  document.addEventListener('click',event=>{
    const {target} = event;
    if(target.closest('[data-assess] [data-copy], [data-assess] [data-send]')) finish();
    const link=target.closest('a[href]');
    if(!link) return;
    if(link.origin===location.origin && ['/revision-gratuita/','/en/free-review/'].includes(link.pathname)) emit('free_review_cta_click');
    if(link.origin===location.origin && ['/dental/demo/','/en/dental/demo/'].includes(link.pathname)) demo('dental','start');
    // Clicks only. The site cannot know whether a message was sent or received, so no event here is a lead or an inquiry.
    const method = contact(target);
    if(method) { emit('contact_click',{method}); emit(method+'_click'); event.stopImmediatePropagation(); }
  },true);
}
setup();
