const button=document.querySelector('#cat')
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
let celebration=false,started=-Infinity,touched=-Infinity
let targetX=0,targetY=0,lookX=0,lookY=0,pointerTime=0
let dirty=true,view
const seconds=()=>performance.now()/1000
const clamp=value=>Math.max(-1,Math.min(1,value))

function hearts(party){
  button.querySelectorAll('svg').forEach(icon=>icon.remove())
  const count=party?9:4
  for(let i=0;i<count;i++){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
    icon.setAttribute('viewBox','0 0 24 24')
    icon.setAttribute('aria-hidden','true')
    icon.innerHTML='<path d="M12 21 3.3 12.5C-2.6 6.4 6.1-1.3 12 5.8 17.9-1.3 26.6 6.4 20.7 12.5Z"/>'
    icon.style.color=['#ff7292','#ffcc55','#ff436f'][i%3]
    button.append(icon)
    const side=i%2?1:-1
    const x=side*(3.2+Math.sin(i*13)*1.7)
    const delay=120+i*(party?164:120)
    const anim=reduced.matches ? icon.animate([{opacity:1},{opacity:1}],{duration:950}) :
      icon.animate([
        {opacity:0,transform:'translate(0, 0) scale(.1)'},
        {opacity:1,offset:.24,transform:'translate('+x*.74+'em, -1.4em) scale(1)'},
        {opacity:1,offset:.69,transform:'translate('+x+'em, -4em) scale(.91) rotate('+side*14+'deg)'},
        {opacity:0,transform:'translate('+x*.72+'em, -5.2em) scale(.45)'}
      ],{duration:1350,delay,easing:'ease-out'})
    anim.onfinish=()=>icon.remove()
    if(reduced.matches)break
  }
}

export function setCatCelebration(active){
  celebration=active
  started=active?seconds():-Infinity
  touched=-Infinity
  button.classList.toggle('celebrating',active)
  button.querySelectorAll('svg').forEach(icon=>icon.remove())
  if(active)hearts(true)
  dirty=true
}

button.addEventListener('click',()=>{
  touched=seconds()
  hearts(false)
  dirty=true
  if(reduced.matches)setTimeout(()=>dirty=true,2400)
})
window.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const rect=button.getBoundingClientRect()
  targetX=clamp((e.clientX-rect.x-rect.width/2)/(innerWidth*.45))
  targetY=clamp((rect.y+rect.height*.32-e.clientY)/(innerHeight*.48))
  pointerTime=seconds()
})
reduced.addEventListener('change',()=>dirty=true)

function renderLoop(){
  let last=-1
  function frame(ms){
    requestAnimationFrame(frame)
    const now=ms/1000
    if(!dirty&&(reduced.matches||now-last<.032))return
    const dt=Math.min(.12,now-last)
    last=now
    const recent=now-pointerTime<3&&!reduced.matches
    const follow=1-Math.exp(-dt*5.6)
    lookX+=((recent?targetX:0)-lookX)*follow
    lookY+=((recent?targetY:0)-lookY)*follow
    view.render({
      time:reduced.matches?0:now, party:celebration,
      elapsed:Math.max(0,now-started),pet:Math.max(0,now-touched),lookX,lookY,reduced:reduced.matches
    })
    dirty=false
  }
  requestAnimationFrame(frame)
}

function flatCat(){
  const image=new Image()
  const surface=document.createElement('canvas')
  button.replaceChildren(surface)
  const ctx=surface.getContext('2d')
  image.onload=()=>dirty=true
  image.src='./cat.webp'
  return {
    resize(size){surface.width=surface.height=size},
    render({time,party,pet,elapsed,reduced}){
      if(!image.naturalWidth)return
      const greeting=pet<2.35
      const dance=party&&elapsed<7.2
      const row=(party?2:0)+(greeting||dance?1:0)
      const frame=reduced?3:Math.floor((greeting?pet*10:dance?elapsed*12:time*2.5)%10)
      const unit=image.naturalWidth/10
      ctx.clearRect(0,0,surface.width,surface.height)
      ctx.drawImage(image,frame*unit,row*unit,unit,unit,0,0,surface.width,surface.height)
    }
  }
}

export async function startCat(){
  const canvas=document.createElement('canvas')
  function resize(){
    const size=Math.min(680,Math.ceil(button.clientWidth*1.5*Math.max(1.6,devicePixelRatio)))
    view.resize(size)
    dirty=true
  }
  function fallback(){
    view=flatCat()
    button.dataset.mode='frames'
    resize()
  }
  try{
    if(!window.WebGL2RenderingContext||!canvas.getContext('webgl2',{alpha:true,antialias:true}))throw new Error('WebGL2')
    const {catScene}=await import('./cat-scene.js')
    view=catScene(canvas)
    button.prepend(canvas)
    button.dataset.mode='3d'
    canvas.addEventListener('webglcontextlost',fallback,{once:true})
  }catch{
    fallback()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(button)
  resize()
  renderLoop()
}
