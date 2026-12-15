import {language, discovery, example, inquiry, draft, assessment, summary, summaryLink} from './demos.mjs'
const c=language(document.documentElement.lang.split('-')[0])
const toggle=document.querySelector('#toggle')
const menu=document.querySelector('#menu')
function expand(open){
  menu.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?c.nav.close:c.nav.menu)
  toggle.textContent=open?'×':'☰'
}
toggle.onclick=()=>{
  expand(!menu.classList.contains('open'))
  if(menu.classList.contains('open')) menu.querySelector('a').focus()
}
menu.onclick=()=>expand(false)
for(const event of ['click','focusin']){
  document.addEventListener(event,e=>{
    if(menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) expand(false)
  })
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){expand(false); toggle.focus()}
})
document.querySelectorAll('.lang a').forEach(a=>a.onclick=()=>{a.hash=location.hash})
const values=form=>Object.fromEntries(new FormData(form))
for(const form of document.querySelectorAll('[data-tool]')){
  const search=form.dataset.tool==='search'
  const sector=form.elements.sector, fields=form.querySelector('.fields')
  const area=form.querySelector('textarea'), status=form.querySelector('[role=status]')
  const text=draft()
  function generate(){
    const data=values(form)
    area.value=text.edit(search?discovery(c,data):inquiry(c,data.sector,data))
    status.textContent=''
  }
  function fill(){
    fields.replaceChildren()
    const item=c.industries[sector.value]
    const defaults=search?{district:item.district,service:item.service,business:''}:example(c,sector.value)
    for(const [key,val] of Object.entries(defaults)){
      const label=document.createElement('label'), input=document.createElement('input')
      label.textContent=search?c.search[key]:c.fields[key].label
      input.name=key
      input.value=val
      input.maxLength=120
      label.append(input)
      fields.append(label)
    }
    generate()
  }
  // Only initialize the second example from the first until someone edits it.
  if(form.hasAttribute('data-follow-search')){
    const source=document.querySelector('[data-tool=search]')
    const sync=()=>{
      sector.value=source.elements.sector.value
      fill()
    }
    source.elements.sector.addEventListener('change',sync)
    source.addEventListener('reset',sync)
    form.addEventListener('input',()=>{
      source.elements.sector.removeEventListener('change',sync)
      source.removeEventListener('reset',sync)
    },{once:true})
  }
  sector.onchange=fill
  fields.oninput=generate
  area.oninput=()=>{text.edit(area.value); status.textContent=''}
  form.onsubmit=e=>{e.preventDefault();generate();area.focus()}
  form.onreset=e=>{e.preventDefault();sector.value=sector.querySelector('option[selected]')?.value||'transport';fill()}
  form.querySelector('[data-copy]').onclick=async()=>{
    text.edit(area.value)
    const ok=await text.copy()
    status.textContent=ok?c.demo.copied:c.demo.fallback
    if(!ok) area.select()
  }
  fill()
}
const survey=document.querySelector('#survey'), results=document.querySelector('#results')
const check=results.querySelector('input'), link=results.querySelector('a'), preview=results.querySelector('pre')
function clear(){
  results.hidden=true
  check.checked=false
  link.hidden=true
  link.removeAttribute('href')
}
survey.onchange=survey.onreset=clear
survey.onsubmit=e=>{
  e.preventDefault()
  clear()
  const answers=values(survey)
  const {recommendations,remaining}=assessment(c,answers)
  if(remaining.length) return
  const status=results.querySelector('[role=status]')
  status.textContent=recommendations.length?'':c.survey.none
  for(const r of recommendations){
    const p=document.createElement('p')
    p.textContent=r.reason+' '+r.action
    status.append(p)
  }
  preview.textContent=summary(c,answers)
  results.hidden=false
  results.focus()
}
check.onchange=()=>{
  const href=summaryLink(c,values(survey),{approved:check.checked,reviewed:preview.textContent})
  link.hidden=!href
  if(href) link.href=href
  else link.removeAttribute('href')
}
