// Dental pilot pages: the commercial landing page and the reusable fictional clinic demo.
// All copy comes from content/*.json (dental key). Prices come from src/config/site.mjs and stay pending.
import {mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {language} from '../src/demos.mjs'
import {site,whatsapp,emailLink,tel,dentalPilot,dentalSupport,clinicPreview as clinic} from '../src/config/site.mjs'
const root='dist/directo'
// Guard: the reusable demo must stay fictional, without contact channels or ratings.
if(clinic.mode!=='fictional'||clinic.ratings!==null||Object.values(clinic.contact).some(Boolean)) throw Error('Demo clinic must stay fictional and contactless')
for(const file of ['dental.css','clinic.mjs']) cpSync('directo/'+file,root+'/'+file)
const money=pen=>'S/ '+pen.toLocaleString('en-US')
const list=items=>`<ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`
for(const code of ['es','en']){
 const c=language(code),d=c.dental
 const path=site.paths[code]+'dental/',demo=path+'demo/'
 const contact=(key,text,cls='button')=>`<a class="${cls}" href="${whatsapp(c,key)}">${text} ↗</a>`
 function write(route,title,body,isDemo=false,schema=''){
  mkdirSync(root+route,{recursive:true})
  const alternate=lang=>site.paths[lang]+'dental/'+(isDemo?'demo/':'')
  const canonical=site.origin+route
  const description=isDemo?d.privacy:d.body
  writeFileSync(root+route+'index.html',`<!doctype html><html lang="${c.lang}"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="${site.robots}">
  <title>${title}</title><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
  <link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/dental.css">
  ${isDemo?'<script type="module" src="/clinic.mjs"></script>':`<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${site.origin}/assets/clinic.webp">${schema}`}
  ${['es','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l==='es'?'es-PE':l}" href="${site.origin+alternate(l==='en'?'en':'es')}">`).join('')}</head>
  <body id="top" class="${isDemo?'clinic':'proposal'}"><a href="#main" class="skip">${c.nav.skip}</a>
  ${isDemo?`<div class="notice">${d.demoLabel}</div>`:''}
  <header><a href="${isDemo?'#top':site.paths[code]}" class="logo">${isDemo?`<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path d="M3 10Q7 34 23 29M13 5Q18 26 34 11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>${clinic.name}`:`<img width="32" height="32" src="/mark.svg" alt="">${site.name}`}</a>
  <div class="lang" role="group" aria-label="${c.nav.language}">${['es','en'].map(l=>`<a lang="${l}" ${code===l?'aria-current="page"':''} href="${alternate(l)}">${l.toUpperCase()}</a>`).join(' / ')}</div></header>
  <main id="main">${body}</main><footer>${isDemo?`<p class="fine">${d.fictionalFoot}</p>`:''}<a href="${isDemo?path:site.paths[code]}">← ${isDemo?d.returnText:d.back}</a>${isDemo?'':`<a href="${tel}">${site.phone}</a><a href="${emailLink}">${site.email}</a><details><summary>${c.nav.privacy}</summary>${c.privacy.join(' ')}</details>`}</footer></body></html>`)
 }
 const org={'@type':'Organization',name:site.name,url:site.origin}
 const schema=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[
  {'@type':'Service',name:d.link,description:d.body,provider:org,areaServed:'Lima, Peru'},
  {'@type':'FAQPage',mainEntity:d.asks.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]})}</script>`
 const plan=({id,pen},i)=>{const [name,summary]=d.packages[i],x=d.deliver[i]
  return `<article id="${id}"><h3>${name}</h3><b>${money(pen)}</b><small>${c.pricing.pending}</small><p>${summary}</p><p class="who">${x.who}</p>
  <h4>${d.includeLabel}</h4>${list(x.yes)}<h4>${d.excludeLabel}</h4>${list(x.no)}<p class="time"><b>${d.timeLabel}:</b> ${x.time}</p>${contact(id,d.talk)}</article>`}
 write(path,d.link+' | '+site.name,`<section class="pair hero"><div><b class="region">${d.link}</b><h1>${d.title}</h1><p>${d.body}</p><p class="lead">${d.lead}</p>
 <div class="actions">${contact('freeDental',d.free)}<a href="${demo}">${d.demo} →</a></div><small>${d.demoNote}</small></div>
 <img src="/assets/clinic.webp" alt="${d.alt}"></section>
 <section class="pair"><div><h2>${d.problemTitle}</h2></div><ol>${d.problems.map(t=>`<li>${t}</li>`).join('')}</ol></section>
 <section class="blue pair"><div><h2>${d.scope}</h2>${d.intro}</div><ol>${d.checks.map(q=>`<li>${q}</li>`).join('')}</ol></section>
 <section><h2>${d.stepsTitle}</h2><ol class="steps">${d.steps.map(([t,x],i)=>`<li><b>0${i+1}</b><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
 <section id="plans"><h2>${d.options}</h2><div class="plans">${dentalPilot.map(plan).join('')}</div><p>${d.credit}</p><p>${d.terms}</p></section>
 <section class="pale pair" id="quote"><div><h2>${d.quoteTitle}</h2></div><div><p>${d.quoteBody}</p>${contact('quoteDental',d.quoteCta)}</div></section>
 <section class="pair"><div><h2>${d.support.title}</h2><b class="price">${money(dentalSupport.pen)} ${d.support.month}</b> <small>${c.pricing.pending}</small></div><div><p>${d.support.body}</p>${contact('supportDental',d.support.cta,'')}</div></section>
 <section class="pair"><div><h2>${d.limitsTitle}</h2></div><ul class="limits">${d.limits.map(t=>`<li>${t}</li>`).join('')}</ul></section>
 <section class="pair" id="faq"><div><h2>${d.asksTitle}</h2></div><div>${d.asks.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="blue pair"><div><h2>${d.finalTitle}</h2></div><div><p>${d.finalBody}</p>${contact('freeDental',d.free)}<br><a href="${site.paths[code]}#booking">${c.heroes.directo.book} ↗</a></div></section>`,false,schema)
 // Reusable fictional clinic. Every field is read from config/content so another vertical or client can swap it.
 const select=(name,label,values)=>`<label>${label}<select name="${name}">${values.map(item=>`<option>${item}</option>`).join('')}</select></label>`
 const info=(title,text)=>`<article><h3>${title}</h3><p>${text}</p></article>`
 write(demo,clinic.name+' | '+d.demoLabel,`<section class="hero pair"><div><b>${d.where} ${clinic.district}</b><h1>${d.demoTitle}</h1><p>${d.demoBody}</p><a class="button" href="#request">${d.choose} ↓</a></div><img src="/assets/chair.webp" alt="${d.clinicAlt}"></section>
 <section id="services"><h2>${d.servicesTitle}</h2><div class="cards">${d.serviceList.map(([t,x])=>info(t,x)).join('')}</div></section>
 <section class="pair" id="request"><div><h2>${d.choose}</h2>${d.privacy}</div>
 <form>${select('visit',d.visit,d.visits)}${select('time',d.time,d.times)}<button type="button" id="check">${d.check}</button>
 <div id="preview" hidden><h3>${d.preview}</h3><p aria-live="polite"></p><button id="copy" type="button">${d.copy}</button><div role="status"></div></div></form></section>
 <section><h2>${d.howTitle}</h2><ol class="steps">${d.how.map(([t,x],i)=>`<li><b>0${i+1}</b><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
 <section><div class="cards">${info(d.placeTitle,d.placeBody)}${info(d.teamTitle,d.teamBody)}${info(d.reviewsTitle,d.reviewsBody)}${info(d.contactTitle,d.contactBody)}</div></section>
 <section><h2>${d.faq}</h2>${d.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`,true)
}
