// Run against the local static build with Playwright and axe-core available.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const base='http://127.0.0.1:8174'
async function test(browser,lang,width){
 const {site,emailLink}=await import('../src/config/site.mjs')
 const c=JSON.parse(readFileSync('content/'+lang+'.json'))
 const p=await browser.newPage({viewport:{width,height:width<700?844:900}})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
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
 assert.equal(await p.title(),c.title)
 assert.equal(await p.locator('[name=robots]').getAttribute('content'),'noindex, nofollow')
 assert(await p.evaluate(()=>[...document.links].every(a=>!a.hash||!!document.getElementById(a.hash.slice(1)))))
 assert.equal(await p.locator('[href^="tel:"]').getAttribute('href'),'tel:+51964312984')
 for(const href of await p.locator('a[href*="wa.me"]').evaluateAll(a=>a.map(x=>x.href))){
  assert(href.startsWith('https://wa.me/51964312984?text='))
  assert(Object.values(c.messages).includes(new URL(href).searchParams.get('text')))
 }
 if([390,1440].includes(width)){
  const path='docs/evidence/editorial-'+lang+(width===390?'-mobile':'-desktop')
  await p.screenshot({path:path+'.jpg',fullPage:true,quality:87})
  await p.screenshot({path:path+'-top.jpg',quality:90})
 }
 if(width<=1050){
  await p.click('#toggle')
  await p.keyboard.press('Escape')
  assert(!await p.isVisible('nav'))
  await p.click('#toggle')
 }
 await p.click('nav a[href="#work"]')
 assert(p.url().endsWith('#work'))
 for(const id of ['search','message']){
  const f=p.locator('[data-tool='+id+']')
  await f.locator('../summary').click()
  const area=f.locator('textarea'), initial=await area.inputValue()
  assert(initial)
  await f.locator('select').selectOption('dental')
  assert.notEqual(await area.inputValue(),initial)
  await f.locator('input').first().fill('Lima')
  await f.locator('button').first().click()
  assert((await area.inputValue()).includes('Lima'))
  await area.fill('Prueba & test')
  await f.locator('[data-copy]').click()
  assert.equal(await p.evaluate(()=>window.copied),'Prueba & test')
  await f.locator('[type=reset]').click()
  assert.equal(await area.inputValue(),initial)
 }
 await p.locator('#survey').locator('../summary').click()
 await p.evaluate(()=>document.querySelectorAll('[value=yes]').forEach(x=>x.click()))
 await p.click('#survey button')
 assert.equal(await p.locator('#results p').count(),8)
 assert(!await p.isVisible('#results a'))
 await p.check('#results input')
 assert.equal(new URL(await p.getAttribute('#results a','href')).searchParams.get('text'),await p.textContent('#results pre'))
 await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true))
 await fits()
 if([390,1440].includes(width)){
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=>(await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[])
 }
 await p.click('#survey button[type=reset]')
 assert(!await p.isVisible('#results'))
 await p.click('.lang a:not([aria-current])')
 await p.waitForFunction(l=>document.documentElement.lang!==l,c.lang)
 assert.notEqual(await p.title(),c.title)
 const other=JSON.parse(readFileSync('content/'+(lang==='es'?'en':'es')+'.json'))
 assert.equal(new URL(await p.getAttribute('.hero .button','href')).searchParams.get('text'),other.messages.general)
 assert((await p.locator('[data-tool=message] textarea').inputValue()).includes(other.demo.confirm))
 assert.deepEqual(errors,[])
 await p.close()
 console.log(lang,width,'passed')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{for(const width of [320,375,390,430,768,1024,1440])await Promise.all(['es','en'].map(lang=>test(b,lang,width)))}
 finally{await b.close()}
})()
