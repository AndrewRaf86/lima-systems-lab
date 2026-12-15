// Menu behavior for the dental pages. The home page gets the same behavior from src/interactive.mjs.
import {language} from './src/demos.mjs'
const c=language(document.documentElement.lang.split('-')[0])
const toggle=document.querySelector('#toggle'), menu=document.querySelector('#menu')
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
