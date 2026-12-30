// Single contact and commercial source. Public renderers must use approvedOffers().
export const site = Object.freeze({
  name: 'Lima Systems', origin: 'https://limasystems.digital',
  phone: '+51 964 312 984', phoneUS: '+1 347 520 6792', email: 'hello@limasystems.digital',
  defaultLanguage: 'en', paths: Object.freeze({es:'/', en:'/en/'}),
  robots: 'noindex, nofollow', complaintsUrl: null,
  projects: Object.freeze({dreamglade:'https://dreamglade.com/', atlas:'https://www.atlasjourneys.world/private-guide-lima/'})
})
export const digits = site.phone.replace(/\D/g,'')
export const tel = 'tel:+' + digits
export const digitsUS = site.phoneUS.replace(/\D/g,'')
export const wa = 'https://wa.me/' + digits
export const emailLink = 'mailto:' + site.email
export const pending = 'pending approval'
export const igv = pending
export const credit = Object.freeze({days:30, percent:100, status:pending})
export const offers = Object.freeze([
  ['diagnostic',490,'fixed'], ['improve',990,'from'], ['web',1900,'from'],
  ['system',2800,'from'], ['training',1500,'from'], ['automation',1200,'from'],
  ['support',350,'monthlyFrom'], ['custom',null,'quote']
].map(([id,pen,kind],i)=>Object.freeze({id,pen,kind,featured:i<3,status:pending})))
// Business Improvement Package. Prices stay hidden (owner decision): nothing renders while status is pending.
export const sprintPrice = Object.freeze({usd:null,pen:null,status:pending})
export function sprintLabel(code,p=sprintPrice){
  if(p.status!=='approved') return null
  const us='US$'+p.usd, pe='S/ '+p.pen
  return code==='es' ? pe+' en Perú, '+us+' en Estados Unidos' : us+' in the U.S., '+pe+' in Peru'
}
export function approvedOffers(){
  return igv === pending ? [] : offers.filter(o=>o.status==='approved')
}
export function whatsapp(copy, intent='general'){
  if (!Object.hasOwn(copy.messages,intent)) throw new RangeError('Unknown contact intent')
  return wa+'?text='+encodeURIComponent(copy.messages[intent])
}

// Return labels for internal review, never a publishable price table by default.
export function offerLabels(copy,{internalReview=false}={}) {
  return (internalReview ? offers : approvedOffers()).map(o=>{
    const [title,description]=copy.offers[o.id]
    const amount=o.pen===null?copy.pricing.quote:'S/ '+o.pen.toLocaleString('en-US')
    const price=[copy.pricing[o.kind],amount,o.kind==='monthlyFrom'?copy.pricing.month:''].filter(Boolean).join(' ')
    const label=o.status===pending || igv===pending ? price+' · '+copy.pricing.pending : price
    return {id:o.id,title,description,label,featured:o.featured}
  })
}

// Separate dental pilot. Never override the original review versions.
export const dentalPilot = Object.freeze([
  {id:'auditDental',pen:390},{id:'launchDental',pen:1490},{id:'globalDental',pen:2800}
].map(item=>Object.freeze({...item,status:pending})))
// Optional monthly support for the dental pilot. Proposal only, never approved.
export const dentalSupport = Object.freeze({id:'supportDental',pen:150,kind:'monthly',status:pending})
// The demonstration clinic is fictional. It must expose no live contact channel and no ratings.
export const clinicPreview = Object.freeze({
  name:'Brisa Clara Dental',district:'Surco',mode:'fictional',
  contact:Object.freeze({whatsapp:null,phone:null,email:null}),ratings:null
})
