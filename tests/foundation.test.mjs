import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { site, tel, digits, wa, whatsapp, offers, approvedOffers, credit, igv, pending } from '../src/config/site.mjs'
import { language, discovery, inquiry, draft, example, assessment, summary, summaryLink } from '../src/demos.mjs'

const locales=['es','en'].map(language)
function shape(x) {
  if(typeof x==='string'){assert.ok(x.trim()); return x.match(/\{\w+\}/g)?.sort()||'text'}
  return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,shape(v)]))
}
test('locale keys, tokens, arrays, fields and offer coverage match',()=>{
  assert.deepEqual(shape(locales[0]),shape(locales[1]))
  for(const c of locales) {
    assert.deepEqual(Object.keys(c.offers),offers.map(x=>x.id))
    for (const o of offers) assert.ok(c.messages[o.id])
    for (const id of Object.keys(c.industries)) assert.deepEqual(c.industries[id].fields, locales[0].industries[id].fields)
  }
  assert.throws(()=>language('fr'))
})
test('preview controls and unpublished commercial decisions',()=>{
  assert.match(site.robots,/noindex/)
  assert.equal(site.complaintsUrl,null)
  assert.equal(igv,pending)
  assert.equal(credit.status,pending)
  assert.ok(offers.every(o=>o.status===pending))
  assert.equal(offers.filter(o=>o.featured).length,3)
  assert.deepEqual(approvedOffers(),[])
})
test('contact destination and URL encoding',()=>{
  assert.equal(digits,'51964312984')
  assert.equal(tel,'tel:+'+digits)
  assert.equal(wa,'https://wa.me/'+digits)
  for (const c of [...locales,{messages:{test:'¿Cotización? A&B + #1 / 50%'}}]) {
    for(const [key,msg] of Object.entries(c.messages)){
      const u=new URL(whatsapp(c,key))
      assert.equal(u.origin+u.pathname,wa)
      assert.deepEqual([...u.searchParams],[['text',msg]])
      assert.equal(u.hash,'')
    }
  }
  assert.throws(()=>whatsapp(locales[0],'constructor'))
})
test('every industry produces complete discovery and inquiry drafts',()=>{
  for (const c of locales){
    assert.equal(Object.keys(c.industries).length,7)
    for(const [sector,item] of Object.entries(c.industries)){
      const query=discovery(c,{sector})
      assert.ok(query.includes(item.district)&&query.includes(item.service))
      assert.doesNotMatch(query,/[{}]/)
      const fields=example(c,sector)
      const text=inquiry(c,sector,{...fields,unknown:'SECRET'})
      for(const value of Object.values(fields)) assert.ok(text.includes(value))
      assert.doesNotMatch(text,/SECRET|undefined|wa\.me/)
    }
    const q=discovery(c,{business:'  Café  A&B ',district:'Lince',service:'$&'})
    assert.ok(q.includes('Café A&B')&&q.includes('Lince')&&q.includes('$&'))
    assert.throws(()=>discovery(c,{sector:'__proto__'}))
    assert.equal(inquiry(c,'transport',{note:'   '}),inquiry(c,'transport'))
  }
})
test('edit, copy, reset and clipboard fallback are local and independent',async()=>{
  let received
  const d=draft('initial',{writeText:s=>{received=s}})
  d.edit('changed')
  assert.equal(await d.copy(),true)
  assert.equal(received,'changed')
  assert.equal(d.reset(),'initial')
  assert.equal(d.text,'initial')
  assert.equal(await draft('x',null).copy(),false)
  assert.equal(await draft('x',{writeText(){throw Error()}}).copy(),false)
})
test('eight transparent rules, all combinations and no stale approval',()=>{
  for(const c of locales) {
    const keys=Object.keys(c.questions)
    assert.equal(keys.length,8)
    assert.deepEqual(assessment(c).remaining,keys)
    assert.throws(()=>summary(c,{}))
    assert.throws(()=>assessment(c,{team:'maybe'}))
    for(let i=0;i<3**keys.length;i++){
      const answers=Object.fromEntries(keys.map((key,n)=>[key,['yes','no','skip'][Math.floor(i/3**n)%3]]))
      const r=assessment(c,answers)
      assert.deepEqual(r.remaining,[])
      assert.deepEqual(r.recommendations.map(x=>x.key),keys.filter(k=>answers[k]==='yes'))
      const reviewed=summary(c,answers)
      assert.equal(summaryLink(c,answers,{reviewed}),null)
      assert.equal(summaryLink(c,answers,{approved:true,reviewed:'stale'}),null)
      const url=new URL(summaryLink(c,answers,{approved:true,reviewed}))
      assert.equal(url.searchParams.get('text'),reviewed)
    }
  }
})
// Unfinished-work markers. TODO/FIXME/TBD/XXX are matched in capitals only, so the Spanish word "todo" is not flagged.
// Lowercase still counts when it is written as a comment marker ("// todo", "# todo") or a bracketed note ("[pending]").
const unfinishedCaps=/\b(?:TODO|FIXME|TBD|XXX)\b/
const unfinishedLower=/(?:\/\/|\/\*|#)\s*(?:todo|fixme|tbd)\b|\[(?:todo|tbd|fixme|insert[^\]]*|pending)\]/i
const hasUnfinished=text=>unfinishedCaps.test(text)||unfinishedLower.test(text)
test('unfinished-marker detector flags real placeholders but not the Spanish word todo',()=>{
  for(const t of ['TODO','// todo: pricing','# TODO','FIXME later','TBD','[pending]','[insert price]','/* todo */','XXX','Precio: TBD','texto TODO aquí']) assert.ok(hasUnfinished(t),t)
  for(const t of ['todo lo que incluye cada una','Todo el equipo','Con todo gusto','para todos','todo: sí','Empieza solo con lo que necesitas hoy.','todos nuestros servicios']) assert.ok(!hasUnfinished(t),t)
})
test('shared public source excludes obsolete branding, old numbers and placeholders',async()=>{
  for(const path of ['content/es.json','content/en.json','src/demos.mjs','src/config/site.mjs']){
    const s=await readFile(new URL('../'+path,import.meta.url),'utf8')
    assert.doesNotMatch(s,/mission[\s_-]*stack|jess[i]ca|34[7]\D*520\D*6792|limasystems\.n[e]t|lorem ipsum|placeholder/i)
    assert.ok(!hasUnfinished(s),path+' contains an unfinished-work marker')
    if(!path.endsWith('site.mjs')) assert.doesNotMatch(s,/@gmail|51964312984/)
  }
})
test('all internal price labels show pending status and public list stays empty',async()=>{
  const {offerLabels}=await import('../src/config/site.mjs')
  for(const c of locales){
    assert.deepEqual(offerLabels(c),[])
    const list=offerLabels(c,{internalReview:true})
    assert.equal(list.length,8)
    assert.ok(list.every(o=>o.label.endsWith(c.pricing.pending)))
    assert.ok(list.find(o=>o.id==='support').label.includes(c.pricing.month))
  }
})
