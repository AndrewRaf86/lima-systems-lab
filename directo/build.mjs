import {cpSync, mkdirSync, writeFileSync} from 'node:fs'
import {site, whatsapp, tel, emailLink} from '../src/config/site.mjs'
import {language} from '../src/demos.mjs'

const root='dist/directo'
for(const dir of ['en','src/config']) mkdirSync(root+'/'+dir,{recursive:true})
for(const file of ['content/es.json','content/en.json','src/config/site.mjs','src/demos.mjs','src/interactive.mjs','directo/booking.mjs','directo/assets','directo/site.css']){
  cpSync(file,root+'/'+file.replace('directo/',''),{recursive:true})
}
const save=(path,text)=>writeFileSync(root+path,text)
save('/robots.txt','User-agent: *\nDisallow: /\n')
save('/sitemap.xml',`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(site.paths).flatMap(p=>[p,p+'dental/']).map(p=>`<url><loc>${site.origin+p}</loc></url>`).join('')}</urlset>`)
const mark=`<svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" fill="currentColor"><path d="M1 2h10v26h26v10H1zM15 2h23v22h-9V17L19 27l-6-6 10-10h-8Z"/></svg>`
save('/mark.svg',mark.replace('aria-hidden="true"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#144deb'))
const chat=`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7 7q1-1 2-.5l1.4 3-1.1 1.6q1.2 2.4 3.7 3.4l1.6-1.4 3 1.5q0 3.8-4.5 2.4Q7 14.6 6.4 9z"/></svg>`
const paragraphs=arr=>arr.map(t=>`<p>${t}</p>`).join('')
for(const code of ['es','en']){
 const c=language(code), h=c.heroes.directo, n=c.nav, d=c.demo, s=c.survey
 const path=site.paths[code], url=site.origin+path
 const button=(intent,text)=>`<a class="button" href="${whatsapp(c,intent)}">${chat}${text}</a>`
 const logo=`<a href="#top" class="logo">${mark}${site.name}</a>`
 const links=ids=>ids.map(id=>`<a href="#${id}">${n[id]||h[id]}</a>`).join('')

 const org={'@type':'Organization',name:site.name,url:site.origin,telephone:site.phone}
 save(path+'index.html',`<!doctype html><html lang="${c.lang}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${c.title}</title><meta name="description" content="${c.description}"><meta name="robots" content="${site.robots}">
 <link rel="canonical" href="${url}">${['es-PE','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${site.origin+site.paths[l==='en'?'en':'es']}">`).join('')}
 <meta property="og:title" content="${c.title}"><meta property="og:description" content="${c.description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${site.origin}/assets/counter.webp">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[org,...Object.values(c.pillars).map(p=>({'@type':'Service',name:p.title,description:p.body,provider:org,areaServed:['Peru','South America','United States']}))]})}</script>
 <link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/site.css"><script type="module" src="/src/interactive.mjs"></script><script type="module" src="/booking.mjs"></script></head>
 <body id="top"><a href="#main" class="skip">${n.skip}</a>
 <header>${logo}
 <div class="lang" role="group" aria-label="${n.language}">${Object.entries(site.paths).map(([l,p])=>`<a lang="${l}" ${code===l?'aria-current="page"':''} href="${p}">${l.toUpperCase()}</a>`).join(' / ')}</div>
 <a class="headcall" href="#booking">${h.book} ↗</a>
 <button id="toggle" aria-controls="menu" aria-expanded="false" aria-label="${n.menu}">☰</button>
 <nav id="menu">${links(['services','work','faq','contact'])}</nav></header>
 <main id="main"><section class="hero pair">
 <div><b class="region">${h.label} · ${h.location}</b>
 <h1>${h.title}<span>${h.accent}</span></h1>
 <p>${h.body}</p><div class="actions">${button('free',h.cta)}<a href="#review">${h.how} ↓</a></div></div>
 <figure><img alt="${h.alt}" fetchpriority="high" src="/assets/counter.webp" width="1450" height="1078">
 <a class="example" href="#example"><span>${chat}${h.sample} <i>↘</i></span>${h.bubble}</a></figure></section>
 <section class="pair blue" id="review"><div><b>${h.free}</b><h2>${h.pitch}</h2></div>
 <div><p>${h.scope}</p>${button('free',h.chat)}<details><summary>${h.after}</summary><p>${h.paid}</p><a href="${whatsapp(c,'diagnostic')}">${h.audit} ↗</a></details></div></section>
 <section class="pair" id="services"><div><h2>${h.improve}</h2><p>${c.pricing.scope}</p><a href="${path}dental/">${c.dental.link} →</a><br><a href="#booking">${h.book} ↘</a></div>
 <div>${h.solutions.map(([id,name,body])=>`<details><summary>${name}</summary><p>${body}</p>${button(id,d.contact)}</details>`).join('')}</div></section>
 <section class="pair pale" id="example"><div><h2>${h.demo}</h2><p>${h.explain}</p></div><div>
 ${tool('message',d.title,'improve')}
 ${tool('search',c.search.title,'visibility')}
 <details><summary>${s.title}</summary><p>${s.rule}</p><form id="survey" autocomplete="off">
 ${Object.entries(c.questions).map(([key,q])=>`<fieldset><legend>${q.q}</legend>${['yes','no','skip'].map(a=>`<label><input required type="radio" name="${key}" value="${a}">${s[a]}</label>`).join('')}</fieldset>`).join('')}
 <button>${s.results}</button> <button type="reset">${d.reset}</button></form>
 <div id="results" tabindex="-1" hidden><div role="status"></div><h3>${s.review}</h3><pre></pre><label><input type="checkbox">${s.approve}</label><a class="button" hidden>${c.contact.whatsapp}</a></div></details>
 </div></section>
 <section id="work"><h2>${h.projects}</h2><div class="pair">${Object.entries(site.projects).map(([key,link])=>`<article><h3>${c.work[key].name}</h3><p>${h[key]}</p><p>${c.work[key].body}</p><a href="${link}">${c.work.visit} ↗</a></article>`).join('')}</div></section>
 <section id="about" class="pair"><div><h2>${c.about.title}</h2><p>${c.about.body}</p><ol>${c.process.map(x=>`<li>${x}</li>`).join('')}</ol></div>
 <div id="faq"><h3>${n.faq}</h3>${[...c.faq,[c.education.title,c.education.body+' '+c.education.example+' '+c.education.limit]].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}<details><summary>${h.partner}</summary><p>${h.partners}</p><a href="${whatsapp(c,'partner')}">${h.refer} ↗</a></details></div></section>
 <section id="contact" class="blue pair"><div><h2>${h.tell}</h2>${button('free',h.cta)}<p>${c.contact.notice}</p><a href="${tel}">${site.phone}</a><br><a href="${emailLink}">${site.email}</a></div>
 <form id="booking" autocomplete="off"><h3>${h.call}</h3><p>${h.schedule}</p><div class="fields">
 <label>${h.date}<input type="date" name="day" required></label><label>${h.time}<input type="time" name="slot" required></label></div>
 <button>${chat}${h.suggest}</button><small>${h.pending}</small></form></section></main>
 <footer>${logo}${links(['services','work','top'])}${site.complaintsUrl?`<a href="${site.complaintsUrl}">${n.complaints}</a>`:''}<details><summary>${n.privacy}</summary>${paragraphs(c.privacy)}</details></footer>
 <div class="mobile" hidden>${button('free',h.cta)}<a href="#booking">${h.book}</a></div></body></html>`)
 function tool(id,title,intent){return `<details><summary>${title}</summary>
 <form data-tool="${id}" autocomplete="off"><p>${id==='search'?c.search.note:d.note}</p>
 ${id==='message'?`<p>${d.before} · <i>“${d.vague}”</i></p>`:''}
 <label>${d.sector}<select name="sector">${Object.entries(c.industries).map(([key,item])=>`<option value="${key}" ${key===(id==='message'?'food':'transport')?'selected':''}>${item.name}</option>`).join('')}</select></label>
 <div class="fields"></div><button>${id==='search'?c.search.generate:d.generate}</button>
 <label>${id==='message'?d.after+' · ':''}${d.edit}<textarea rows="6"></textarea></label>
 <button type="button" data-copy>${d.copy}</button> <button type="reset">${d.reset}</button>
 <div role="status"></div></form><a class="line" href="${whatsapp(c,intent)}">${id==='search'?h.cta:d.contact} ↗</a></details>`}
}
await import('./dental.mjs')
