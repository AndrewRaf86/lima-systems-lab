// Dental pilot inside Lima Inteligente: the commercial landing and the fictional clinic demo.
// Copy comes from content/*.json (dental key). No prices are published: every package is quoted.
import {mkdirSync, writeFileSync} from 'node:fs'
import {site, whatsapp, dentalPilot, clinicPreview as clinic} from '../src/config/site.mjs'
import {language} from '../src/demos.mjs'
import {page, chat, json} from './shell.mjs'

const root=process.env.LIMA_OUT||'dist/inteligente'
const publish=process.env.LIMA_PUBLISH==='1'
const robots=publish?'index, follow, max-image-preview:large':site.robots
// Guard: the reusable demo must stay fictional, without contact channels or ratings.
if(clinic.mode!=='fictional'||clinic.ratings!==null||Object.values(clinic.contact).some(Boolean)) throw Error('Demo clinic must stay fictional and contactless')
const list=items=>`<ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`
const step=(t,x)=>`<div class="step"><h3>${t}</h3><div><p>${x}</p></div></div>`

for(const code of ['es','en']){
 const c=language(code), d=c.dental, i=c.inteligente, n=i.nav, h=c.heroes.inteligente
 const home=site.paths[code], landing=home+'dental/', demo=landing+'demo/'
 const button=(intent,text)=>`<a class="button" href="${whatsapp(c,intent)}">${chat}${text}</a>`
 const menu=['services','industries','work','about','pricing','faq','contact'].map(id=>[home+'#'+id,n[id]])
 const back=`<a href="${home}">← ${i.dental.backHome}</a>`
 const save=(route,html)=>{mkdirSync(root+route,{recursive:true}); writeFileSync(root+route+'index.html',html)}

 if(!/cuesta|cost/i.test(d.asks[0][0])) throw Error('Dental cost question moved: update the override')
 const asks=d.asks.map(([q,a],k)=>k===0?[q,i.dental.costAnswer]:[q,a])
 const org={'@type':'Organization',name:site.name,url:site.origin}
 const schema=json({'@context':'https://schema.org','@graph':[
  {'@type':'Service',name:d.link,description:d.body,provider:org,areaServed:'Lima, Peru'},
  {'@type':'FAQPage',mainEntity:asks.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]})
 const plan=({id},k)=>{const [name,summary]=d.packages[k], x=d.deliver[k]
  return `<div class="plan" id="${id}"><div><h3>${name}</h3><b class="price">${i.dental.quote}</b><p>${summary}</p><p>${x.who}</p></div>
  <div><h4>${d.includeLabel}</h4>${list(x.yes)}<h4>${d.excludeLabel}</h4>${list(x.no)}<p><b>${d.timeLabel}:</b> ${x.time}</p>${button(id,d.talk)}</div></div>`}

 const main=`
 <section class="hero"><div class="intro"><span class="kicker">${d.link} &nbsp; / &nbsp; ${h.location}</span>
 <h1>${d.title}</h1><p>${d.body}</p><p>${d.lead}</p>
 <div class="actions">${button('freeDental',d.free)}<a href="${demo}">${d.demo} →</a></div><p class="note">${d.demoNote}</p></div>
 <div class="photo"><img src="/assets/clinic.webp" alt="${d.alt}"></div></section>
 <section class="split"><h2>${d.problemTitle}</h2><ol>${d.problems.map(t=>`<li>${t}</li>`).join('')}</ol></section>
 <section class="split mint"><div><h2>${d.scope}</h2><p>${d.intro}</p></div><ol>${d.checks.map(q=>`<li>${q}</li>`).join('')}</ol></section>
 <section class="steps"><h2>${d.stepsTitle}</h2>${d.steps.map(([t,x])=>step(t,x)).join('')}</section>
 <section id="plans" class="tint"><h2>${d.options}</h2>${dentalPilot.map(plan).join('')}<p>${i.dental.terms}</p></section>
 <section class="split" id="quote"><div><h2>${d.quoteTitle}</h2></div><div><p>${d.quoteBody}</p>${button('quoteDental',d.quoteCta)}</div></section>
 <section class="split tint"><div><h2>${d.support.title}</h2><b class="price">${i.dental.quote}</b></div><div><p>${i.dental.supportBody}</p><a href="${whatsapp(c,'supportDental')}">${d.support.cta} ↗</a></div></section>
 <section class="split"><h2>${d.limitsTitle}</h2><ul>${d.limits.map(t=>`<li>${t}</li>`).join('')}</ul></section>
 <section id="faq"><h2>${d.asksTitle}</h2>${asks.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
 <section id="contact" class="split"><div><h2>${d.finalTitle}</h2></div><div><p>${d.finalBody}</p>${button('freeDental',d.free)}<p><a href="${home}#contact">${n.contact} ↗</a></p></div></section>`
 save(landing,page({c,code,title:i.dentalTitle,description:d.body,route:landing,home,menu,robots,
  alternate:l=>site.paths[l]+'dental/',head:schema,scripts:['/nav.mjs'],body:{main},extraFooter:back}))

 // Fictional clinic. Every field comes from config and content, so another clinic or vertical can swap it.
 const select=(name,label,values)=>`<label>${label}<select name="${name}">${values.map(v=>`<option>${v}</option>`).join('')}</select></label>`
 const demoMain=`
 <section class="hero"><div class="intro"><span class="kicker">${clinic.name} &nbsp; / &nbsp; ${d.where} ${clinic.district}</span>
 <h1>${d.demoTitle}</h1><p>${d.demoBody}</p><div class="actions"><a class="button" href="#request">${d.choose} ↓</a></div></div>
 <div class="photo"><img src="/assets/chair.webp" alt="${d.clinicAlt}"></div></section>
 <section id="services" class="steps"><h2>${d.servicesTitle}</h2>${d.serviceList.map(([t,x])=>step(t,x)).join('')}</section>
 <section class="split tint" id="request"><div><h2>${d.choose}</h2><p>${d.privacy}</p></div>
 <form class="request">${select('visit',d.visit,d.visits)}${select('time',d.time,d.times)}<button type="button" id="check">${d.check}</button>
 <div id="preview" hidden><h3>${d.preview}</h3><p aria-live="polite"></p><button id="copy" type="button">${d.copy}</button><div role="status"></div></div></form></section>
 <section class="steps"><h2>${d.howTitle}</h2>${d.how.map(([t,x])=>step(t,x)).join('')}</section>
 <section class="tint">${[[d.placeTitle,d.placeBody],[d.teamTitle,d.teamBody],[d.reviewsTitle,d.reviewsBody],[d.contactTitle,d.contactBody]].map(([t,x])=>`<div class="step plain"><h3>${t}</h3><div><p>${x}</p></div></div>`).join('')}</section>
 <section id="faq"><h2>${d.faq}</h2>${d.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
 <section class="split"><div><p>${d.fictionalFoot}</p></div><div><a class="button" href="${landing}">← ${d.returnText}</a></div></section>`
 save(demo,page({c,code,title:clinic.name+' | '+d.demoLabel,description:d.privacy,route:demo,home,menu,robots:site.robots,
  alternate:l=>site.paths[l]+'dental/demo/',scripts:['/nav.mjs','/clinic.mjs'],quick:false,body:{before:`<div class="notice">${d.demoLabel}</div>`,main:demoMain},extraFooter:`<a href="${landing}">← ${d.returnText}</a>`}))
}
