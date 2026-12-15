const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
for(const lang of ['es','en']){
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.txt=text}}))
 for(const width of [320,375,390,430,768,1024,1440]){
 await p.setViewportSize({width,height:width<700?844:900})
 await p.goto('http://127.0.0.1:8176/'+(lang==='es'?'':'en/')+'dental/')
 assert.equal(await p.locator('article').count(),3)
 assert.equal(await p.locator('[href^="https://wa.me/51964312984"]').count(),7)
 for(const page of ['dental','clinic']){
 if(page==='clinic'){
 await p.click('.actions a:last-child')
 assert.equal(await p.locator('a[href^="https:"],a[href^="tel:"],a[href^="mailto:"]').count(),0)
 await p.selectOption('[name=visit]',{index:2})
 await p.selectOption('[name=time]',{index:1})
 await p.click('#check')
 await p.click('#copy')
 assert((await p.evaluate(()=>window.txt)).includes(await p.inputValue('[name=visit]')))
 }
 assert.equal(await p.getAttribute('[name=robots]','content'),'noindex, nofollow')
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));scrollTo(0,0)})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if([1440,390].includes(width)){
 await p.screenshot({path:'docs/evidence/'+page+'-'+lang+'-'+width+'.jpg',fullPage:true,quality:86})
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const issues=await p.evaluate(async()=>(await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes[0].target]))
 assert.deepEqual(issues,[])
 }
 }
 console.log(lang,width,'both passed')
 }
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await b.close()}
})()
