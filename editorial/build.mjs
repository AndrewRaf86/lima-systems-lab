import {cpSync, mkdirSync, writeFileSync} from 'node:fs'
import {site, whatsapp, tel, emailLink, offerLabels, credit} from '../src/config/site.mjs'
import {language} from '../src/demos.mjs'

const root='dist/editorial'
for(const dir of ['en','src/config']) mkdirSync(root+'/'+dir,{recursive:true})
for(const file of ['content/es.json','content/en.json','src/config/site.mjs','src/demos.mjs','src/interactive.mjs','editorial/assets','editorial/site.css']){
  cpSync(file,root+'/'+file.replace('editorial/',''),{recursive:true})
}
const save=(path,text)=>writeFileSync(root+path,text)
save('/robots.txt','User-agent: *\nDisallow: /\n')
save('/sitemap.xml',`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(site.paths).map(p=>`<url><loc>${site.origin+p}</loc></url>`).join('')}</urlset>`)
const mark=`<svg aria-hidden="true" width="37" height="37" viewBox="0 0 40 40" fill="currentColor"><path d="M1 1h10v28h28v10H1zm14 0h10v14h14v10H15zM29 1h10v10H29z"/></svg>`
save('/mark.svg',mark.replace('aria-hidden="true"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#ac4124'))
const chat=`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7 7q1-1 2-.5l1.4 3-1.1 1.6q1.2 2.4 3.7 3.4l1.6-1.4 3 1.5q0 3.8-4.5 2.4Q7 14.6 6.4 9z"/></svg>`
const paragraphs=arr=>arr.map(t=>`<p>${t}</p>`).join('')
for(const code of ['es','en']){
 const c=language(code), h=c.heroes.editorial, n=c.nav, d=c.demo, s=c.survey
 const path=site.paths[code], url=site.origin+path
 const button=(intent,text)=>`<a class="button" href="${whatsapp(c,intent)}">${chat}${text}</a>`
 const logo=`<a href="#top" class="logo">${mark}${site.name}</a>`
 const links=ids=>ids.map(id=>`<a href="#${id}">${n[id]||h[id]}</a>`).join('')
 const offers=offerLabels(c,{internalReview:true})
 const row=o=>`<article class="row"><div><h3>${o.title}</h3>${o.label}</div><p>${o.description}</p><a href="${whatsapp(c,o.id)}" aria-label="${n.contact} · ${o.title}">${chat} ↗</a></article>`
 const tool=(id,title,intent)=>`<details><summary>${title}</summary>
 <form data-tool="${id}" autocomplete="off"><p>${id==='search'?c.search.note:d.note}</p>
 ${id==='message'?`<p>${d.before} · <i>“${d.vague}”</i></p>`:''}
 <label>${d.sector}<select name="sector">${Object.entries(c.industries).map(([key,item])=>`<option value="${key}" ${key==='transport'?'selected':''}>${item.name}</option>`).join('')}</select></label>
 <div class="fields"></div><button>${id==='search'?c.search.generate:d.generate}</button>
 <label>${id==='message'?d.after+' · ':''}${d.edit}<textarea rows="6"></textarea></label>
 <button type="button" data-copy>${d.copy}</button> <button type="reset">${d.reset}</button>
 <div role="status"></div></form><a class="line" href="${whatsapp(c,intent)}">${id==='search'?h.review:d.contact} ↗</a></details>`
 const org={'@type':'Organization',name:site.name,url:site.origin,telephone:site.phone}
 save(path+'index.html',`<!doctype html><html lang="${c.lang}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${c.title}</title><meta name="description" content="${c.description}"><meta name="robots" content="${site.robots}">
 <link rel="canonical" href="${url}">${['es-PE','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${site.origin+site.paths[l==='en'?'en':'es']}">`).join('')}
 <meta property="og:title" content="${c.title}"><meta property="og:description" content="${c.description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${site.origin}/assets/lima.webp">
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[org,...Object.values(c.pillars).map(p=>({'@type':'Service',name:p.title,description:p.body,provider:org,areaServed:['Peru','South America','United States']}))]})}</script>
 <link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/site.css"><script type="module" src="/src/interactive.mjs"></script></head>
 <body id="top"><a href="#main" class="skip">${n.skip}</a>
 <header>${logo}<nav id="menu">${links(['services','work','pricing','about'])}</nav>
 <div class="lang" role="group" aria-label="${n.language}">${Object.entries(site.paths).map(([l,p])=>`<a lang="${l}" ${code===l?'aria-current="page"':''} href="${p}">${l.toUpperCase()}</a>`).join('/')}</div>
 ${button('general',n.contact)}<button id="toggle" aria-expanded="false" aria-controls="menu" aria-label="${n.menu}">☰</button></header>
 <main id="main"><section class="hero"><img alt="" src="/assets/lima.webp" fetchpriority="high">
 <div><strong>${h.label}</strong><h1>${h.title}<br><em>${h.accent}</em></h1>
 <p>${h.body}</p><div class="actions">${button('general',h.cta)}<a href="#tools">${n.demo} ↓</a></div></div>
 <small>⌖ &nbsp; ${h.location}</small></section>
 <section id="services" aria-label="${n.services}">${Object.entries(c.pillars).map(([k,p],i)=>`<article><h2><i>0${i+1}</i>${p.title}</h2><p>${p.body}</p></article>`).join('')}</section>
 <section class="split dark" id="tools"><div><h2>${c.education.title}</h2>${paragraphs([c.education.body,c.education.example,c.education.limit])}</div>
 <div><strong>${d.title}</strong>${tool('search',c.search.title,'visibility')}${tool('message',h.inquiry,'improve')}
 <details><summary>${h.assessment}</summary><h3>${s.title}</h3><p>${s.rule}</p><form id="survey" autocomplete="off">
 ${Object.entries(c.questions).map(([key,q])=>`<fieldset><legend>${q.q}</legend>${['yes','no','skip'].map(a=>`<label><input required type="radio" name="${key}" value="${a}">${s[a]}</label>`).join('')}</fieldset>`).join('')}
 <button>${s.results}</button> <button type="reset">${d.reset}</button></form>
 <div id="results" tabindex="-1" hidden><div role="status"></div><h3>${s.review}</h3><pre></pre><label><input type="checkbox">${s.approve}</label><a class="button" hidden>${c.contact.whatsapp}</a></div></details></div></section>
 <section id="work"><h2>${c.work.title}</h2><div class="split">${Object.entries(site.projects).map(([k,href])=>`<article><h3>${c.work[k].name}</h3><p>${c.work[k].body}</p><p><em>${h[k]}</em></p><a class="line" href="${href}">${c.work.visit} ↗</a></article>`).join('')}</div></section>
 <section id="pricing"><h2>${c.pricing.title}</h2>${offers.filter(o=>o.featured).map(row).join('')}<details><summary>${c.pricing.more}</summary>${offers.filter(o=>!o.featured).map(row).join('')}</details>
 <p>${c.pricing.pending} · ${c.pricing.credit.replace('{days}',credit.days).replace('{percent}',credit.percent)}</p>${c.pricing.scope}</section>
 <section class="split" id="about"><img src="/assets/cafe.webp" loading="lazy" alt="${h.cafe}"><div><strong>${c.about.title}</strong><h2>${h.promise}</h2><p>${c.about.body}</p><ol>${c.process.map(t=>`<li>${t}</li>`).join('')}</ol><p>${c.about.training}</p>${button('training',c.offers.training[0])}</div></section>
 <section class="split" id="faq"><h2>${n.faq}</h2><div>${c.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="dark split" id="contact"><div><h2>${c.contact.title}</h2>${c.contact.body}</div><div>${button('general',c.contact.whatsapp)}<p>${c.contact.notice}</p><a href="${tel}">${site.phone}</a><br><a href="${emailLink}">${site.email}</a></div></section></main>
 <footer>${logo}${links(['faq','contact','top'])}${site.complaintsUrl?`<a href="${site.complaintsUrl}">${n.complaints}</a>`:''}<details><summary>${n.privacy}</summary>${paragraphs(c.privacy)}</details></footer></body></html>`)
}
