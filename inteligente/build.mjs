// Lima Inteligente: home page, dental resource pages and public bundle.
// LIMA_OUT sets the output folder. LIMA_PUBLISH=1 builds the production version (indexable, sitemap).
import {cpSync, mkdirSync, writeFileSync, readFileSync} from 'node:fs'
import {site, whatsapp, tel, emailLink, digits, wa, clinicPreview} from '../src/config/site.mjs'
import {language} from '../src/demos.mjs'
import {page, chat, mark, json} from './shell.mjs'

const root=process.env.LIMA_OUT||'dist/inteligente'
const publish=process.env.LIMA_PUBLISH==='1'
const robots=publish?'index, follow, max-image-preview:large':site.robots
mkdirSync(root+'/en',{recursive:true}); mkdirSync(root+'/src/config',{recursive:true}); mkdirSync(root+'/content',{recursive:true})
for(const file of ['src/demos.mjs','inteligente/assets','inteligente/site.css','inteligente/nav.mjs','inteligente/assess.mjs']){
  cpSync(file,root+'/'+file.replace('inteligente/',''),{recursive:true})
}
// The dental pages reuse the existing photos and the clinic demo script.
cpSync('directo/assets/clinic.webp',root+'/assets/clinic.webp'); cpSync('directo/assets/chair.webp',root+'/assets/chair.webp'); cpSync('directo/clinic.mjs',root+'/clinic.mjs')
// Public bundle: only what the browser scripts read. Internal prices, draft offers and unrelated copy stay out.
const pick=code=>{const c=JSON.parse(readFileSync(`content/${code}.json`,'utf8'))
  return {lang:c.lang,nav:c.nav,demo:{fallback:c.demo.fallback},dental:{template:c.dental.template,copied:c.dental.copied},inteligente:{assess:c.inteligente.assess}}}
for(const code of ['es','en']) writeFileSync(`${root}/content/${code}.json`,JSON.stringify(pick(code)))
writeFileSync(root+'/src/config/site.mjs',`// Generated public configuration. Contact and demo clinic only.
export const site=Object.freeze(${JSON.stringify({name:site.name,origin:site.origin,phone:site.phone,email:site.email,paths:site.paths})})
export const digits=${JSON.stringify(digits)}
export const tel=${JSON.stringify(tel)}
export const wa=${JSON.stringify(wa)}
export const emailLink=${JSON.stringify(emailLink)}
export const clinicPreview=Object.freeze(${JSON.stringify(clinicPreview)})
export function whatsapp(copy,intent='general'){
  if(!Object.hasOwn(copy.messages,intent)) throw new RangeError('Unknown contact intent')
  return wa+'?text='+encodeURIComponent(copy.messages[intent])
}
`)
const save=(path,text)=>{mkdirSync(root+path.replace(/[^/]*$/,''),{recursive:true}); writeFileSync(root+path,text)}
save('/mark.svg',mark.replace('aria-hidden="true"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#097359'))
const indexable=[...Object.values(site.paths),...Object.values(site.paths).map(p=>p+'dental/')]
if(publish){
  save('/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`)
  save('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexable.map(p=>`<url><loc>${site.origin+p}</loc></url>`).join('')}</urlset>`)
} else {
  save('/robots.txt','User-agent: *\nDisallow: /\n')
  save('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...indexable,...Object.values(site.paths).map(p=>p+'dental/demo/')].map(p=>`<url><loc>${site.origin+p}</loc></url>`).join('')}</urlset>`)
}

const intents=['web','improve','automation','custom','training','diagnostic']
for(const code of ['es','en']){
 const c=language(code), h=c.heroes.inteligente, i=c.inteligente, a=i.assess, home=site.paths[code], n=i.nav
 const button=(intent,text)=>`<a class="button" href="${whatsapp(c,intent)}">${chat}${text}</a>`
 const menu=['services','industries','work','about','pricing','faq','contact'].map(id=>['#'+id,n[id]])
 const org={'@type':'Organization',name:site.name,url:site.origin,telephone:site.phone,email:site.email,description:i.description,areaServed:'Peru',knowsLanguage:['es-PE','en']}
 const schema=json({'@context':'https://schema.org','@graph':[org,
  ...i.services.flatMap(s=>s.items.map(([name,description])=>({'@type':'Service',name,description,provider:org}))),
  {'@type':'FAQPage',mainEntity:i.faq.map(([q,t])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:t}}))}]})

 const options=obj=>Object.entries(obj).map(([k,v],x)=>`<option value="${k}">${v.label}</option>`).join('')
 const first=a.goals.start, aud=a.audiences.business
 const message=a.message.replace('{goal}',first.phrase).replace('{audience}',aud.phrase)
 const services=i.services.map((s,k)=>`<div class="step"><h3>${s.title}</h3><div><p>${s.body}</p>
 <ul class="items">${s.items.map(([name,text,st])=>`<li><b>${name}${st?` <span class="tag">${i.statusLabels[st]}</span>`:''}</b><span>${text}</span></li>`).join('')}</ul>
 <p class="eg"><b>${i.exampleLabel}:</b> ${s.example}</p><p><a href="${whatsapp(c,intents[k])}">${s.cta} ↗</a></p></div></div>`).join('')
 const w=i.work, dentalPath=home+'dental/'
 const project=(name,tag,body,extra='',link='')=>`<article class="split"><div><h3>${name}</h3><span class="tag">${tag}</span></div><div><p>${body}</p>${extra}${link}</div></article>`

 const main=`
 <section class="hero">
 <div class="intro"><span class="kicker">${h.label} &nbsp; / &nbsp; ${h.location}</span>
 <h1>${h.title} <span>${h.accent}</span></h1>
 <p>${h.body}</p><div class="actions">${button('general',h.cta)}<a href="#services">${h.explore} ↓</a></div></div>
 <div class="scene">
 <form data-assess autocomplete="off">
 <div class="heading"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>${a.title}</div>
 <label class="selector"><span>${a.goalLabel}</span><select name="goal">${options(a.goals)}</select></label>
 <label class="selector"><span>${a.audienceLabel}</span><select name="audience">${options(a.audiences)}</select></label>
 <div class="result" role="status" aria-live="polite"><b>${a.resultLabel}</b><h3>${first.title}</h3><p>${first.body}</p><b>${a.stepsLabel}</b><ol>${first.steps.map(t=>`<li>${t}</li>`).join('')}</ol><p class="fine">${aud.note}</p></div>
 <div class="row"><a class="button" data-send href="${wa}?text=${encodeURIComponent(message)}">${chat}${a.send}</a><button type="button" data-copy>${a.copy}</button></div>
 <div role="status" data-copied></div>
 <p class="fine" style="grid-column:1/-1">${a.note}</p></form><small>${h.hint}</small></div>
 </section>
 <section id="services"><h2>${i.servicesTitle}</h2><p class="lead">${i.servicesIntro}</p><p class="source">${i.context}</p>${services}</section>
 <section id="industries" class="tint"><h2>${i.industriesTitle}</h2><p class="lead">${i.industriesIntro}</p>
 <ul class="industries">${i.industries.map(([t,x])=>`<li><b>${t}</b><span>${x}</span></li>`).join('')}</ul>
 <p>${i.industriesDental.text} <a href="${dentalPath}">${i.industriesDental.link} →</a></p></section>
 <section id="work"><h2>${w.title}</h2><p class="lead">${w.intro}</p>
 ${Object.entries(site.projects).map(([k,href])=>project(c.work[k].name,w.tags.live,c.work[k].body,`<p>${c.heroes.editorial[k]}</p>`,`<a href="${href}">${w.visit} ↗</a>`)).join('')}
 ${project(w.rigging.name,w.tags.internal,w.rigging.body)}
 ${project(w.jarvis.name,w.tags.experimental,w.jarvis.body)}
 ${project(w.pulse.name,w.tags.content,w.pulse.body)}
 ${project(w.demo.name,w.tags.demo,w.demo.body,'',`<p><a href="${dentalPath}demo/">${w.demo.visit} →</a></p><p><a href="${dentalPath}">${w.demo.resource} →</a></p>`)}</section>
 <section id="about" class="split"><img src="/assets/shop.webp" alt="${h.alt}" loading="lazy">
 <div><h2>${i.about.title}</h2><p>${i.about.body}</p><ol>${i.about.process.map(t=>`<li>${t}</li>`).join('')}</ol><p>${i.about.principles}</p></div></section>
 <section class="split" id="pricing"><div><h2>${i.pricing.title}</h2><p>${i.pricing.intro}</p>${button('quote',i.pricing.cta)}</div>
 <div><ol>${i.pricing.steps.map(t=>`<li>${t}</li>`).join('')}</ol>
 <details><summary>${i.pricing.people.title}</summary><p>${i.pricing.people.body}</p></details>
 <details><summary>${i.pricing.companies.title}</summary><p>${i.pricing.companies.body}</p></details></div></section>
 <section id="faq"><h2>${c.nav.faq}</h2>${i.faq.map(([q,t])=>`<details><summary>${q}</summary><p>${t}</p></details>`).join('')}</section>
 <section id="contact" class="split"><div><h2>${i.contact.title}</h2><p>${i.contact.body}</p></div><div>${button('general',c.contact.whatsapp)}<p>${c.contact.notice}</p><a href="${tel}">${site.phone}</a><br><a href="${emailLink}">${site.email}</a></div></section>`

 save(home+'index.html',page({c,code,title:i.title,description:i.description,route:home,home,menu,robots,
  alternate:l=>site.paths[l],head:schema,scripts:['/nav.mjs','/assess.mjs'],body:{main}}))
}
await import('./dental.mjs')
