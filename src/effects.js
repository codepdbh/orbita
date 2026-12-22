const canvas=document.querySelector('#effects')
const ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const flakes=Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()])
let particles=[],last=0,bursts=[],winter
function resize(){
  canvas.width=innerWidth
  canvas.height=innerHeight
}
resize()
window.addEventListener('resize',resize)

function burst(x,y){
  const color=['#ffce5b','#fd7694','#68ddff','#a78bff','#fff5b2'][Math.floor(Math.random()*5)]
  for(let i=0;i<72;i++){
    const a=2*Math.PI*i/72
    const speed=(.4+Math.random()*.6)*Math.min(canvas.width*.36,245)
    particles.push({x,y,dx:speed*Math.cos(a),dy:speed*Math.sin(a),color:i%4?color:'#fff6cb',life:1+Math.random()*.55})
  }
}
function draw(now){
  requestAnimationFrame(draw)
  if(now-last<30||reduced)return
  const dt=Math.min(.05,(now-last)/1000)
  last=now
  const {width:w,height:h}=canvas
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle=winter?'#f3faff':'#ffdc77'
  for(const f of flakes){
    const [x,y,r]=f
    f[1]=(y+dt*(r+.24)*(winter?.055:.017))%1
    ctx.globalAlpha=.44+.34*Math.sin(now*.0017+200*r)
    ctx.beginPath()
    ctx.arc(x*w+12*Math.sin(now*.001+7*y),y*h,r*r*2+.45,0,Math.PI*2)
    ctx.fill()
  }
  while(bursts.length&&bursts[0]<now){
    const x=(Math.random()*.26+.05+(bursts.length%2?.64:0))*w
    burst(x,(.12+Math.random()*.47)*h)
    bursts.shift()
  }
  ctx.lineCap='round'
  for(const p of particles){
    p.life-=dt
    ctx.globalAlpha=Math.max(0,Math.min(1,p.life*1.5))
    ctx.strokeStyle=p.color
    ctx.lineWidth=2.5
    ctx.beginPath()
    ctx.moveTo(p.x,p.y)
    p.x+=p.dx*dt
    p.y+=p.dy*dt
    ctx.lineTo(p.x+p.dx*.035,p.y+p.dy*.035)
    p.dx*=Math.exp(-dt*1.5)
    p.dy=p.dy*Math.exp(-dt*1.5)+dt*95
    ctx.stroke()
  }
  particles=particles.filter(p=>p.life>0)
  ctx.globalAlpha=1
}
if(!reduced)requestAnimationFrame(draw)

let audio, timer, gain, beat=0
const melody=[72,76,79,83,81,79,76,74,71,74,79,81,79,76,74,67]
function note(key,delay=0,duration=2){
  if(!gain)return
  const osc=audio.createOscillator(), env=audio.createGain()
  const start=audio.currentTime+delay
  osc.frequency.value=440*2**((key-69)/12)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(.07,start+.025)
  env.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(env).connect(gain)
  osc.start(start)
  osc.stop(start+duration)
}
export function sound(){
  if(gain){
    clearInterval(timer)
    gain.disconnect()
    gain=null
    return false
  }
  audio??=new AudioContext()
  audio.resume()
  gain=audio.createGain()
  gain.connect(audio.destination)
  function play(){
    note(melody[beat%16])
    if(beat%4===0)note([48,53,55,48][beat%16/4],0,3.8)
    beat++
  }
  play()
  timer=setInterval(play,740)
  return true
}
export function finale(){
  if(!reduced)bursts=Array.from({length:20},(_,i)=>performance.now()+390*i)
  ;[60,64,67,72,76,79,84,79,84].forEach((key,i)=>note(key,i*.17))
}
export function resetEffects(snowy){
  winter=snowy
  bursts=[]
  particles=[]
}
