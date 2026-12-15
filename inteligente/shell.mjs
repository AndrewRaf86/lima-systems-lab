// Shared page frame for every Lima Inteligente page: head, header, footer.
import {site,whatsapp,tel,emailLink} from '../src/config/site.mjs'
import {readFileSync} from 'node:fs'

export const mark=`<svg aria-hidden="true" width="40" height="36" viewBox="0 0 44 36" fill="currentColor"><path d="M0 33 13 3h8L8 33zm12 0L25 3h8L20 33zm12 0 7-16h8l-4 9h9l-3 7Z"/></svg>`
export const chat=`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3.6 17.3a10 10 0 1 1 3.2 3.2L2 22z"/><path fill="currentColor" stroke="none" d="M7 7q1-1 2-.5l1.4 3-1.1 1.6q1.2 2.4 3.7 3.4l1.6-1.4 3 1.5q0 3.8-4.5 2.4Q7 14.6 6.4 9z"/></svg>`
export const paragraphs=arr=>arr.map(t=>`<p>${t}</p>`).join('')
export const money=pen=>'S/ '+pen.toLocaleString('en-US')
export const json=data=>`<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>`
export const content=code=>JSON.parse(readFileSync(`content/${code}.json`,'utf8'))

// page: {c, code, title, description, route, alternate(lang), body, scripts, head, home, menu, extraFooter}
export function page({c,code,title,description,route,alternate,body,scripts=[],head='',home,menu,extraFooter='',quick=true,robots=site.robots}){
 const n=c.inteligente.nav, url=site.origin+route
 const button=(intent,text)=>`<a class="button" href="${whatsapp(c,intent)}">${chat}${text}</a>`
 const logo=`<a href="${home}#top" class="logo">${mark}${site.name}</a>`
 const links=items=>items.map(([href,label])=>`<a href="${href}">${label}</a>`).join('')
 const alternates=['es-PE','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${site.origin+alternate(l==='en'?'en':'es')}">`).join('')
 return `<!doctype html><html lang="${c.lang}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${title}</title><meta name="description" content="${description}"><meta name="robots" content="${robots}">
 <link rel="canonical" href="${url}">${alternates}
 <meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="${code==='es'?'es_PE':'en_US'}"><meta property="og:image" content="${site.origin}/assets/shop.webp">
 ${head}<link rel="icon" href="/mark.svg"><link rel="preload" href="/assets/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css">${scripts.map(s=>`<script type="module" src="${s}"></script>`).join('')}</head>
 <body id="top"><a href="#main" class="skip">${c.nav.skip}</a>
 ${body.before||''}<header>${logo}
 <div class="lang" role="group" aria-label="${c.nav.language}">${Object.keys(site.paths).map(l=>`<a lang="${l}" ${code===l?'aria-current="page"':''} href="${alternate(l)}">${l.toUpperCase()}</a>`).join('')}</div>
 ${quick?`<a class="quick" href="${whatsapp(c)}">${chat}${c.heroes.inteligente.chat}</a>`:''}
 <button id="toggle" aria-controls="menu" aria-expanded="false" aria-label="${c.nav.menu}">☰</button>
 <nav id="menu">${links(menu)}</nav></header>
 <main id="main">${body.main}</main>
 <footer>${logo}${links([[home+'#services',n.services],[home+'#work',n.work],[home+'#pricing',n.pricing],['#top',n.top]])}${extraFooter}${site.complaintsUrl?`<a href="${site.complaintsUrl}">${c.nav.complaints}</a>`:''}<details><summary>${c.nav.privacy}</summary>${paragraphs((c.inteligente.privacy||c.privacy))}</details></footer></body></html>`
}
