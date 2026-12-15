import {language} from './src/demos.mjs'
import {whatsapp} from './src/config/site.mjs'
const c=language(document.documentElement.lang.split('-')[0])
const form=document.querySelector('#booking')
const {day,slot}=form.elements
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima'}).format(new Date())
day.min=today()
form.oninput=()=>slot.setCustomValidity('')
form.onsubmit=e=>{
  e.preventDefault()
  const start=new Date(day.value+'T'+slot.value+':00-05:00')
  if(!(start.getTime()>Date.now())){
    slot.setCustomValidity(c.heroes.directo.invalid)
    slot.reportValidity()
    return
  }
  const date=start.toLocaleDateString(c.lang,{timeZone:'America/Lima',dateStyle:'long'})
  const booking=c.messages.booking.replace('{date}',date).replace('{time}',slot.value)
  location.assign(whatsapp({messages:{booking}},'booking'))
}
const bar=document.querySelector('.mobile')
new IntersectionObserver(([hero])=>{
  bar.hidden=hero.isIntersecting
}).observe(document.querySelector('.actions'))
document.querySelector('.example').onclick=()=>{
  document.querySelector('[data-tool=message]').closest('details').open=true
}
