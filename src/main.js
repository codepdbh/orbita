import {calendar,remaining} from './dates.js'
import {flatVisitors} from './fallback.js'
import {sound,finale,resetEffects} from './effects.js'
import {startCat,setCatCelebration} from './cat.js'

const $=selector=>document.querySelector(selector)
const clock=$('#clock'), dialog=$('dialog'), globe=$('#globe')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const units=['Días','Horas','Minutos','Segundos']
const dateFormat=new Intl.DateTimeFormat('es',{dateStyle:'long'})
const monthFormat=new Intl.DateTimeFormat('es',{month:'long',year:'numeric'})
let list, selected, key, celebrating, preview=false, world
let previous=[]
function fitTitle(){
  const h=$('h1')
  const ratio=innerWidth/innerHeight
  let size=Math.min(innerHeight*(ratio>1.3?.15:ratio>.8?.125:.137),innerWidth*.191)
  const width=innerWidth*(ratio>1.3?.665:.90)
  h.style.whiteSpace='nowrap'
  h.style.width='max-content'
  h.style.setProperty('--title',size+'px')
  size*=Math.min(1,width/h.offsetWidth)
  if(size<31&&selected.name.length>20&&ratio<.8){
    h.style.whiteSpace='normal'
    h.style.textWrap='balance'
    size=Math.min(30,innerHeight*.046)
  }else h.style.whiteSpace='nowrap'
  // Keep the title clear of floating controls in landscape and portrait.
  const nav=$('nav').getBoundingClientRect()
  const safeWidth=Math.max(0,2*Math.min(nav.left-innerWidth/2,innerWidth/2-$('.brand').getBoundingClientRect().right)-32)
  if(h.offsetWidth*size/parseFloat(h.style.getPropertyValue('--title'))>safeWidth){
    const available=h.getBoundingClientRect().bottom-nav.bottom-5
    const lines=h.style.whiteSpace==='normal'?2:1
    size=Math.min(size,Math.max(16,available/lines))
  }
  h.style.width=''
  h.style.setProperty('--title',size+'px')
}
function updateClock(values){
  if(values.join()===previous.join())return
  const rebuild=values[0].length!==previous[0]?.length
  if(rebuild){
    clock.classList.toggle('wide',values[0].length>2)
    clock.innerHTML=values.map((v,i)=>'<div class="unit"><div class="digits">'+
      '<div class="digit"><b></b></div>'.repeat(v.length)+'</div><span class="label">'+
      units[i].toUpperCase()+'</span></div>').join('<div class="colon"></div>')
  }
  const numbers=values.join('')
  clock.querySelectorAll('.digit').forEach((el,i)=>{
    const digit=el.firstChild, old=digit.textContent
    if(old===numbers[i])return
    digit.textContent=numbers[i]
    if(!rebuild&&!reduced){
      const flap=document.createElement('b')
      flap.className='flap'
      flap.setAttribute('aria-hidden','true')
      flap.textContent=old
      el.append(flap)
      setTimeout(()=>flap.textContent=numbers[i],145)
      setTimeout(()=>flap.remove(),330)
    }
  })
  clock.setAttribute('aria-label',values.map((v,i)=>Number(v)+' '+units[i]).join(', '))
  previous=values
}
function celebrate(){
  celebrating=true
  setCatCelebration(true)
  clock.hidden=true
  $('#finale').hidden=false
  $('#finale h2').textContent=selected.message
  $('#back').hidden=!preview
  world?.spin()
  finale()
}
function refresh(now){
  list=calendar(now)
  key=now.toDateString()
}
function tick(){
  const now=new Date()
  if(key!==now.toDateString()){
    const wasFirst=selected.id===list[0].id
    refresh(now)
    if(selected.date<new Date(now.getFullYear(),now.getMonth(),now.getDate())||wasFirst&&list[0].id!==selected.id){
      select(list[0])
      if(dialog.open)fillCalendar()
      return
    }
    if(dialog.open)fillCalendar()
  }
  if(preview&&now>=selected.date)preview=celebrating=false
  if(preview||celebrating)return
  if(now>=selected.date)celebrate()
  else updateClock(remaining(selected.date,now))
}
function select(entry){
  selected=entry
  setCatCelebration(false)
  preview=celebrating=false
  previous=[]
  const winter=['christmas','year'].includes(entry.model)
  resetEffects(winter)
  $('#sky').classList.toggle('snow',winter)
  $('h1').textContent=entry.name
  document.title=entry.name+' · Órbita'
  $('time').textContent=dateFormat.format(entry.date)
  $('time').dateTime=[entry.date.getFullYear(),entry.month,entry.day].map(n=>String(n).padStart(2,'0')).join('-')
  fitTitle()
  world?.change(entry.model)
  $('#finale').hidden=true
  clock.hidden=false
  tick()
  if(!reduced)$('#stage').animate([{opacity:.55,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],{duration:380})
}
function step(by){
  select(list[(list.findIndex(e=>e.id===selected.id)+by+list.length)%list.length])
}
function fillCalendar(){
  const dates=$('#dates')
  $('#summary').textContent=list.length+' fechas del mundo · Hora local'
  dates.replaceChildren()
  let current
  for(const e of list){
    const month=monthFormat.format(e.date)
    if(month!==current){
      const heading=document.createElement('h3')
      heading.textContent=month
      dates.append(heading)
      current=month
    }
    const button=document.createElement('button')
    const day=document.createElement('strong')
    day.textContent=String(e.day).padStart(2,'0')
    button.append(day,e.name)
    if(e.id===selected.id)button.setAttribute('aria-current','date')
    button.onclick=()=>{dialog.close();select(e)}
    dates.append(button)
  }
}
$('#open').onclick=()=>{
  fillCalendar()
  dialog.showModal()
  $('#dates [aria-current]').scrollIntoView({block:'center'})
}
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{
  const {left,right,top,bottom}=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom))dialog.close()
})
$('#preview').onclick=()=>{
  dialog.close()
  preview=selected.date>new Date()
  celebrate()
}
$('#replay').onclick=celebrate
$('#back').onclick=()=>select(selected)
$('#next').onclick=()=>step(1)
$('#prev').onclick=()=>step(-1)
$('#sound').onclick=()=>$('#sound').setAttribute('aria-pressed',String(sound()))
$('#screen').hidden=!document.fullscreenEnabled
$('#screen').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
document.addEventListener('fullscreenchange',()=>$('#screen').setAttribute('aria-pressed',String(!!document.fullscreenElement)))
window.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
  if(e.key==='Escape'&&preview)select(selected)
})
window.addEventListener('resize',fitTitle)
refresh(new Date())
startCat()
select(list[0])
setInterval(tick,250)
document.addEventListener('visibilitychange',tick)
document.fonts.ready.then(fitTitle)

function fallback(){
  const exterior=flatVisitors($('#outside'),reduced)
  const image=new Image()
  image.alt=''
  globe.replaceChildren(image)
  globe.setAttribute('aria-label','Animar la esfera')
  globe.title='Toca la esfera'
  function spin(){
    if(!reduced)image.animate([{transform:'rotate(0deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0deg)'}],{duration:560})
  }
  globe.onclick=spin
  return {change(type){exterior(type);image.src='./models/'+type+'.webp'},spin}
}
try{
  if(!window.WebGL2RenderingContext||!document.createElement('canvas').getContext('webgl2'))throw new Error('WebGL2')
  const {createGlobe}=await import('./globe.js')
  world=createGlobe(globe,reduced)
  world.change(selected.model)
}catch{
  world=fallback()
  world.change(selected.model)
}
