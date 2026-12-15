// Run against the local static build with Playwright and axe-core available.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const base=process.env.BASE||'http://127.0.0.1:8175'
async function test(browser,lang,width){
 const {site,emailLink}=await import('../src/config/site.mjs')
 const c=JSON.parse(readFileSync('content/'+lang+'.json')), i=c.inteligente, a=i.assess
 const p=await browser.newPage({viewport:{width,height:width<700?844:900}})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}))
 await p.goto(base+(lang==='es'?'/':'/en/'))
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))})
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+width+' overflow')
 await fits()
 const mail=p.locator('a[href^="mailto:"]')
 assert.equal(await mail.count(),1)
 assert.equal(await mail.textContent(),site.email)
 assert.equal(await mail.getAttribute('href'),emailLink)
 assert.equal(await p.locator('#contact a.button').count(),1)
 assert.equal(await p.title(),i.title)
 assert(await p.locator('[name=robots]').getAttribute('content'))
 assert(await p.evaluate(()=>[...document.links].every(a=>!a.hash||a.pathname!==location.pathname||!!document.getElementById(a.hash.slice(1)))))
 assert.equal(await p.locator('[href^="tel:"]').first().getAttribute('href'),'tel:+51964312984')
 assert.equal(await p.locator('.step').count(),6)
 assert.equal(await p.locator('.industries li').count(),10)
 assert.equal(await p.locator('#work article').count(),4)
 const body=await p.locator('body').innerText()
 assert(!/aeropuerto|airport|traslado|transfer|taxi|S\/\s?\d|mission[\s_-]*stack|jess[i]ca|jarvis|\bpulse\b|experiment/i.test(body),'inherited text, removed project or price')
 for(const href of await p.locator('a[href*="wa.me"]').evaluateAll(a=>a.map(x=>x.href))){
  assert(href.startsWith('https://wa.me/51964312984?text='))
  const text=new URL(href).searchParams.get('text')
  assert(Object.values(c.messages).includes(text)||text.startsWith(a.message.split('{')[0]),text)
 }
 if([390,1440].includes(width)){
  const path='docs/evidence/inteligente-'+lang+(width===390?'-mobile':'-desktop')
  await p.screenshot({path:path+'.jpg',fullPage:true,quality:87})
  await p.screenshot({path:path+'-top.jpg',quality:90})
 }
 // Menu
 await p.click('#toggle'); await p.keyboard.press('Escape'); assert(!await p.isVisible('nav'))
 await p.click('#toggle')
 await p.click('nav a[href="#work"]')
 assert(p.url().endsWith('#work'))
 // Assessment: every goal and audience gives its own recommendation and a matching WhatsApp message
 const form=p.locator('[data-assess]')
 for(const [goal,g] of Object.entries(a.goals)) for(const [aud,u] of Object.entries(a.audiences)){
  await form.locator('[name=goal]').selectOption(goal)
  await form.locator('[name=audience]').selectOption(aud)
  assert.equal(await form.locator('.result h2').textContent(),g.title)
  assert.equal(await form.locator('.result ol li').count(),3)
  assert.equal(await form.locator('.result .fine').textContent(),u.note)
  const text=new URL(await form.locator('[data-send]').getAttribute('href')).searchParams.get('text')
  assert.equal(text,a.message.replace('{goal}',g.phrase).replace('{audience}',u.phrase))
 }
 await form.locator('[data-copy]').click()
 assert.equal(await p.evaluate(()=>window.copied),new URL(await form.locator('[data-send]').getAttribute('href')).searchParams.get('text'))
 assert.equal(await form.locator('[data-copied]').textContent(),a.copied)
 await p.locator('#faq details').first().locator('summary').click()
 await p.locator('#pricing details').first().locator('summary').click()
 await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true))
 await fits()
 if([390,1440].includes(width)){
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=>(await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[])
 }
 await p.click('.lang a:not([aria-current])')
 await p.waitForFunction(l=>document.documentElement.lang!==l,c.lang)
 assert.notEqual(await p.title(),i.title)
 assert.deepEqual(errors,[])
 await p.close()
 console.log(lang,width,'passed')
}
async function dental(browser,lang,width){
 const {site}=await import('../src/config/site.mjs')
 const c=JSON.parse(readFileSync('content/'+lang+'.json')), d=c.dental
 const home=site.paths[lang], landing=home+'dental/', demo=landing+'demo/'
 const p=await browser.newPage({viewport:{width,height:width<700?844:900}})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}))
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+width+' overflow')
 const axe=async()=>{
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=>(await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[])
 }
 // Landing
 await p.goto(base+landing)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))})
 await fits()
 assert.equal(await p.title(),c.inteligente.dentalTitle)
 await p.evaluate(()=>{})
 assert(!/S\/\s?\d/.test(await p.locator('body').innerText()),'dental price')
 assert(await p.locator('[name=robots]').getAttribute('content'))
 assert.equal(await p.locator('h1').count(),1)
 const ld=JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())
 assert(ld['@graph'].some(x=>x['@type']==='FAQPage'))
 assert(!JSON.stringify(ld).includes('aggregateRating'))
 const was=await p.locator('a[href*="wa.me"]').evaluateAll(a=>a.map(x=>x.href))
 assert(was.length>=7)
 for(const href of was){
  assert(href.startsWith('https://wa.me/51964312984?text='))
  assert(Object.values(c.messages).includes(new URL(href).searchParams.get('text')))
 }
 assert.equal(await p.locator('#plans .plan').count(),3)
 assert.equal(await p.locator('a[href="'+demo+'"]').count(),1)
 await p.click('#toggle'); await p.keyboard.press('Escape'); assert(!await p.isVisible('nav'))
 if([390,1440].includes(width)){
  await p.screenshot({path:'docs/evidence/inteligente-dental-'+lang+'-'+width+'.jpg',fullPage:true,quality:80})
  await axe()
 }
 await p.click('.lang a:not([aria-current])')
 await p.waitForFunction(l=>document.documentElement.lang!==l,c.lang)
 assert(p.url().endsWith((lang==='es'?'/en/':'/')+'dental/'))
 // Demo
 await p.goto(base+demo)
 await fits()
 assert.equal(await p.locator('.notice').textContent(),d.demoLabel)
 assert.equal(await p.locator('[name=robots]').getAttribute('content'),'noindex, nofollow')
 assert.equal(await p.locator('a[href*="wa.me"],a[href^="tel:"],a[href^="mailto:"]').count(),0)
 assert.equal(await p.locator('script[type="application/ld+json"]').count(),0)
 assert(!/aggregateRating|ratingValue/.test(await p.content()))
 assert(await p.evaluate(()=>[...document.links].every(a=>a.origin===location.origin)))
 await p.selectOption('[name=visit]',{index:1}); await p.selectOption('[name=time]',{index:1})
 await p.click('#check')
 assert(await p.isVisible('#preview'))
 const text=await p.textContent('#preview p')
 assert(text.includes('Surco')&&text.includes(d.visits[1]))
 await p.click('#copy')
 assert.equal(await p.evaluate(()=>window.copied),text)
 if([390,1440].includes(width)){
  await p.screenshot({path:'docs/evidence/inteligente-demo-'+lang+'-'+width+'.jpg',fullPage:true,quality:80})
  await axe()
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log(lang,width,'dental passed')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{for(const width of [320,375,390,430,768,1024,1440])await Promise.all(['es','en'].flatMap(lang=>[test(b,lang,width),dental(b,lang,width)]))}
 finally{await b.close()}
})()
