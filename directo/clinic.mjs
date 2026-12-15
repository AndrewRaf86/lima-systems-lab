import {language,draft} from './src/demos.mjs'
import {clinicPreview} from './src/config/site.mjs'
const c=language(document.documentElement.lang.split('-')[0])
const form=document.querySelector('form'), preview=document.querySelector('#preview')
const message=draft()
function update(){
  const {visit,time}=form.elements
  const str=c.dental.template.replace('{district}',clinicPreview.district).replace('{visit}',visit.value).replace('{time}',time.value)
  preview.querySelector('p').textContent=message.edit(str)
  preview.querySelector('[role=status]').textContent=''
}
form.onchange=update
document.querySelector('#check').onclick=()=>{update();preview.hidden=false;preview.scrollIntoView({block:'nearest'})}
document.querySelector('#copy').onclick=async()=>{preview.querySelector('[role=status]').textContent=await message.copy()?c.dental.copied:c.demo.fallback}
