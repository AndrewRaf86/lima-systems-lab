// Quick technology assessment. Predefined answers only: no network, no AI call, nothing stored.
import {language, draft} from './src/demos.mjs'
import {wa} from './src/config/site.mjs'
const c=language(document.documentElement.lang.split('-')[0]), a=c.inteligente.assess
const form=document.querySelector('[data-assess]')
const result=form.querySelector('.result'), send=form.querySelector('[data-send]'), status=form.querySelector('[data-copied]')
const text=draft()
function render(){
  const goal=a.goals[form.elements.goal.value], who=a.audiences[form.elements.audience.value]
  result.querySelector('h3').textContent=goal.title
  result.querySelector('p').textContent=goal.body
  result.querySelector('ol').replaceChildren(...goal.steps.map(t=>Object.assign(document.createElement('li'),{textContent:t})))
  result.querySelector('.fine').textContent=who.note
  const message=a.message.replace('{goal}',goal.phrase).replace('{audience}',who.phrase)
  send.href=wa+'?text='+encodeURIComponent(message)
  text.edit(message)
  status.textContent=''
}
form.onchange=render
form.onsubmit=e=>e.preventDefault()
form.querySelector('[data-copy]').onclick=async()=>{status.textContent=(await text.copy())?a.copied:a.fallback}
render()
