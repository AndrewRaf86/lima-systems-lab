import test, {before} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync, readdirSync, statSync, mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {site, emailLink} from '../src/config/site.mjs'

const out=mkdtempSync(join(tmpdir(),'lima-int-'))
const read=p=>readFileSync(join(out,p),'utf8')
const walk=dir=>readdirSync(dir).flatMap(f=>{const p=join(dir,f);return statSync(p).isDirectory()?walk(p):[p]})
const text=p=>/\.(html|xml|txt|svg|json|mjs|css)$/.test(p)
const pages={es:['index.html','dental/index.html','dental/demo/index.html'],en:['en/index.html','en/dental/index.html','en/dental/demo/index.html']}
const content={es:JSON.parse(readFileSync('content/es.json','utf8')),en:JSON.parse(readFileSync('content/en.json','utf8'))}
before(()=>{execFileSync('node',['inteligente/build.mjs'],{env:{...process.env,LIMA_OUT:out},stdio:'pipe'})})

test('no retired branding, old contact or personal data in the built site',()=>{
  const bad=/mission[\s_-]*stack|mission[s]tack|jess[i]ca|limasystems\.n[e]t|34[7][\s.-]*520|@gmail|\+1[\s-]?34[7]/i
  for(const p of walk(out).filter(text)) assert.doesNotMatch(readFileSync(p,'utf8'),bad,p)
})
test('no retired branding in tracked public and config files',()=>{
  const bad=/mission[\s_-]*stack|mission[s]tack|34[7][\s.-]*520/i
  for(const f of ['README.md','package.json','site.webmanifest','robots.txt','sitemap.xml','favicon.svg','vercel.json','content/es.json','content/en.json','src/config/site.mjs','scripts/build-site.mjs'])
    assert.doesNotMatch(readFileSync(f,'utf8'),bad,f)
})
test('every page has its own title, description, noindex, canonical and hreflang',()=>{
  const titles=new Set()
  for(const [code,list] of Object.entries(pages)) for(const f of list){
    const h=read(f)
    const title=h.match(/<title>(.*?)<\/title>/)[1], desc=h.match(/<meta name="description" content="(.*?)">/)[1]
    assert(title.length>20&&desc.length>40,f)
    assert(!titles.has(title),'duplicate title '+f); titles.add(title)
    assert.match(h,/<meta name="robots" content="noindex, nofollow">/)
    assert.match(h,/<link rel="canonical" href="https:\/\/limasystems\.digital\//)
    assert.equal((h.match(/hreflang=/g)||[]).length,3)
    assert(h.includes(`<html lang="${content[code].lang}">`))
    assert.equal((h.match(/<h1[ >]/g)||[]).length,1,f)
  }
  assert.equal(read('robots.txt'),'User-agent: *\nDisallow: /\n')
})
test('home page presents a general technology company, not a dental-first one',()=>{
  for(const code of ['es','en']){
    const h=read(pages[code][0]), i=content[code].inteligente
    assert.equal(i.services.length,6)
    assert.equal(i.services.flatMap(s=>s.items).length,13,'13 services')
    for(const s of i.services) assert(h.includes(s.title),s.title)
    for(const [name] of i.services.flatMap(s=>s.items)) assert(h.includes(name),name)
    assert.equal(i.industries.length,10)
    for(const [name] of i.industries) assert(h.includes(name),name)
    assert(h.includes('id="industries"')&&h.includes('id="work"')&&h.includes('id="pricing"')&&!h.includes('id="dental"'))
    const hero=h.slice(h.indexOf('<h1'),h.indexOf('id="services"'))
    assert.doesNotMatch(hero,/dental|dentist|clínica|clinic/i,'hero must not be dental-first')
    assert((h.match(/dental/gi)||[]).length<=12,'dental stays a secondary resource')
    assert(h.includes(i.faq[0][0]))
    assert.equal((h.match(/class="step"/g)||[]).length,6)
    assert.equal((h.match(/<article class="split">/g)||[]).length,4,'four projects')
    for(const p of ['DreamGlade|Dreamglade','Atlas Private Journeys','Master Lifting &amp; Rigging|Master Lifting & Rigging','Brisa Clara']) assert.match(h,new RegExp(p))
    assert.doesNotMatch(h,/aeropuerto|airport|traslado|transfer|taxi|<blockquote/i)
    assert.doesNotMatch(h,/\bS\/\s?\d/)
  }
})
test('removed projects and process labels are gone from every built file',()=>{
  for(const p of walk(out).filter(text)){
    const t=readFileSync(p,'utf8')
    assert.doesNotMatch(t,/jarvis|\bpulse\b|experiment|\bmission[\s_-]*stack|jess[i]ca/i,p)
  }
  for(const code of ['es','en']){
    const i=content[code].inteligente
    assert.deepEqual(Object.keys(i.work).sort(),['atlas','demo','dreamglade','intro','rigging','tags','title','visit'])
    assert.deepEqual(Object.keys(i.work.tags).sort(),['demo','internal','live'])
    assert(!i.statusLabels,'no status labels')
    for(const s of i.services.flatMap(s=>s.items)) assert.equal(s.length,2,'no per-service tags')
    assert.equal(i.faq.length,7)
  }
})
test('hero links have no decorative arrows, and the project cards say what each site does',()=>{
  for(const code of ['es','en']){
    const h=read(pages[code][0]), i=content[code].inteligente
    assert(h.includes(`href="#services">${content[code].heroes.inteligente.explore}</a>`))
    for(const k of ['dreamglade','atlas','rigging','demo']) assert(h.includes(i.work[k].body),k)
    assert.doesNotMatch(i.servicesIntro+i.work.intro,/—|–/)
  }
})
test('the quick assessment has six goals, three audiences and matching ES and EN content',()=>{
  const goals=Object.keys(content.es.inteligente.assess.goals)
  assert.deepEqual(goals,Object.keys(content.en.inteligente.assess.goals))
  assert.equal(goals.length,6)
  for(const code of ['es','en']){
    const a=content[code].inteligente.assess
    assert.equal(Object.keys(a.audiences).length,3)
    for(const g of Object.values(a.goals)) assert.equal(g.steps.length,3)
    assert(/IA|AI/.test(a.note)&&/predefin/i.test(a.note))
    const h=read(pages[code][0])
    assert(h.includes('data-assess')&&h.includes(a.note))
  }
  const pub=JSON.parse(read('content/es.json'))
  assert(pub.inteligente.assess&&!('pricing' in pub)&&!('dental' in pub&&pub.dental.pilot))
  assert.equal(Object.keys(JSON.parse(read('content/es.json')).inteligente).join(),'assess')
})
test('structured data parses, names Lima Systems and makes no unsupported claims',()=>{
  for(const list of Object.values(pages)) for(const f of list.slice(0,2)){
    const m=read(f).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)
    const ld=JSON.parse(m[1]), s=JSON.stringify(ld)
    assert(s.includes('Lima Systems'))
    assert(!/"(aggregateRating|ratingValue|review|address|geo)":/.test(s))
    assert(ld['@graph'].some(x=>x['@type']==='FAQPage'))
  }
  assert(!read('dental/demo/index.html').includes('ld+json'))
})
test('contact comes only from the approved phone, WhatsApp and email',()=>{
  for(const list of Object.values(pages)) for(const f of list){
    const h=read(f)
    for(const m of h.matchAll(/href="(tel:[^"]*)"/g)) assert.equal(m[1],'tel:+51964312984')
    for(const m of h.matchAll(/href="(mailto:[^"]*)"/g)) assert.equal(m[1],emailLink)
    for(const m of h.matchAll(/href="(https:\/\/wa\.me\/[^"?]*)/g)) assert.equal(m[1],'https://wa.me/51964312984')
  }
  assert.equal((read('index.html').match(/mailto:/g)||[]).length,1)
})
test('the demo clinic exposes no contact channel, rating or external link',()=>{
  for(const f of ['dental/demo/index.html','en/dental/demo/index.html']){
    const h=read(f)
    assert.doesNotMatch(h,/wa\.me|tel:|mailto:|aggregateRating|ratingValue|<form[^>]*action/)
    assert.deepEqual([...h.matchAll(/<a [^>]*href="([^"]*)"/g)].map(m=>m[1]).filter(u=>/^https?:/.test(u)),[])
    assert(h.includes('class="notice"'))
  }
})
test('dental pages link to each other and across languages',()=>{
  const es=read('dental/index.html'), en=read('en/dental/index.html')
  assert(es.includes('href="/dental/demo/"')&&en.includes('href="/en/dental/demo/"'))
  assert(es.includes('href="/en/dental/"')&&en.includes('href="/dental/"'))
  assert(read('index.html').includes('href="/dental/"')&&read('en/index.html').includes('href="/en/dental/"'))
})
test('no public prices anywhere: every offer is quoted',()=>{
  for(const p of walk(out).filter(text)){
    const t=readFileSync(p,'utf8')
    assert.doesNotMatch(t,/\bS\/\s?\d|PEN\s?\d|USD\s?\d|\$\s?\d{2,}|"price":|priceCurrency|pendiente de aprobación|pending approval/i,p)
  }
  for(const code of ['es','en']){
    assert(read(pages[code][1]).includes(content[code].inteligente.dental.quote))
    assert(read(pages[code][0]).includes(content[code].inteligente.pricing.intro))
  }
})
test('the production build is indexable with a sitemap, and the demo stays noindex',()=>{
  const prod=mkdtempSync(join(tmpdir(),'lima-prod-'))
  execFileSync('node',['inteligente/build.mjs'],{env:{...process.env,LIMA_OUT:prod,LIMA_PUBLISH:'1'},stdio:'pipe'})
  const get=p=>readFileSync(join(prod,p),'utf8')
  for(const f of [...pages.es.slice(0,2),...pages.en.slice(0,2)]) assert.match(get(f),/<meta name="robots" content="index, follow, max-image-preview:large">/,f)
  for(const f of [pages.es[2],pages.en[2]]) assert.match(get(f),/<meta name="robots" content="noindex, nofollow">/,f)
  const map=get('sitemap.xml'), robots=get('robots.txt')
  assert.match(robots,/Allow: \//); assert.match(robots,/Sitemap: https:\/\/limasystems\.digital\/sitemap\.xml/)
  assert.equal((map.match(/<loc>/g)||[]).length,4)
  assert(!map.includes('/demo/'))
})
test('the public bundle leaves out prices, internal copy and sales material',()=>{
  const files=walk(out).map(p=>p.slice(out.length))
  assert(!files.some(f=>/sales|internal|tracker|kit|evidence|docs|tests/i.test(f)),files.join())
  const cfg=read('src/config/site.mjs')
  assert.doesNotMatch(cfg,/dentalPilot|dentalSupport|offers|pen:/)
  for(const code of ['es','en']) assert.doesNotMatch(read(`content/${code}.json`),/\bpen\b|S\/|crédito|pending/i)
})
test('every internal link target exists on the page or in the build',()=>{
  const files=new Set(walk(out).map(p=>p.slice(out.length)))
  for(const list of Object.values(pages)) for(const f of list){
    const h=read(f)
    const ids=new Set([...h.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]))
    for(const [,href] of h.matchAll(/<a [^>]*href="([^"]*)"/g)){
      if(/^(https?:|tel:|mailto:)/.test(href)) continue
      const [path,hash]=href.split('#')
      if(!path) assert(ids.has(hash),f+' #'+hash)
      else assert(files.has(path.endsWith('/')?path+'index.html':path),f+' '+href)
    }
    for(const [,src] of h.matchAll(/(?:src|href)="(\/[^"]*\.(?:css|mjs|svg|webp))"/g)) assert(files.has(src),f+' '+src)
  }
})
