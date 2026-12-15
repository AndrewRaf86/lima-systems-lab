import {whatsapp} from './config/site.mjs'
import es from '../content/es.json' with {type:'json'}
import en from '../content/en.json' with {type:'json'}

export function language(code) {
  if(code==='es') return es
  if(code==='en') return en
  throw new RangeError('Unsupported language')
}
function clean(value) {
  return typeof value==='string' ? value.trim().replace(/\s+/gu,' ').slice(0,120).toWellFormed() : ''
}
function industry(c,id) {
  if(!Object.hasOwn(c.industries,id)) throw new RangeError('Unknown industry')
  return c.industries[id]
}
// Render plain text into textContent or textarea.value. Never insert user HTML.
export function discovery(c,{sector='transport',district,service,business}={}) {
  const item=industry(c,sector)
  const where=clean(district)||item.district
  const what=clean(service)||item.service
  const name=clean(business)
  return (name?c.search.named:(item.query??c.search.open)).replace(/\{(what|where|name)\}/g,
    (_,key)=>({what,where,name})[key])
}
export function inquiry(c,sector,values={}) {
  const item=industry(c,sector)
  const lines=item.fields.flatMap(key=>{
    const v=clean(values[key])
    return v ? [c.fields[key].label+': '+v] : []
  })
  return [item.intro,...lines,c.demo.confirm].join('\n')
}
// One editable draft per instance. No persistence, network or global state.
export function draft(initial='', clipboard=globalThis.navigator?.clipboard) {
  let text=initial
  return {
    get text(){return text},
    edit(value){text=String(value);return text},
    reset(){text=initial;return text},
    async copy(){
      if(!clipboard?.writeText || !text.trim()) return false
      try {await clipboard.writeText(text);return true} catch {return false}
    }
  }
}
export function example(c,sector) {
  return Object.fromEntries(industry(c,sector).fields.map(key=>[key,c.fields[key].sample]))
}
export function assessment(c,answers={}) {
  const recommendations=[], remaining=[]
  for (const [key,q] of Object.entries(c.questions)) {
    if(!Object.hasOwn(answers,key)){remaining.push(key);continue}
    if(!['yes','no','skip'].includes(answers[key])) throw new RangeError('Invalid answer')
    if(answers[key]==='yes') recommendations.push({key,reason:q.reason,action:q.action})
  }
  return {remaining,recommendations}
}
export function summary(c,answers) {
  const {remaining,recommendations}=assessment(c,answers)
  if(remaining.length) throw new Error('Incomplete assessment')
  return [c.messages.general,...recommendations.map(r=>c.questions[r.key].topic)].join('\n')
}
// Explicit click only. Recheck the exact previewed text after any changes.
export function summaryLink(c,answers,{approved=false,reviewed}={}) {
  const current=summary(c,answers)
  if(approved!==true || reviewed!==current) return null
  return whatsapp({messages:{summary:current}},'summary')
}
