import * as T from 'three'
import {visitorPath,pairing} from './paths.js'
import {ball,group,plaque,pipe,box,star,ring,heart,batchParts,shiny,lit,snow,dark,gold} from './models.js'
import {winterCast} from './winter.js'

const colors=[0xffac25,0xff3864,0x35c5ee,0xb485ff]
const kinds={
  year:['lantern','star'],book:['plane','pencil'],atom:['planet','comet'],
  heart:['heart','letter'],flower:['butterfly','bird'],smile:['balloon','star'],
  water:['fish','bubble'],earth:['bird','butterfly'],family:['letter','heart'],
  bee:['bee','butterfly'],plant:['butterfly','bee'],chess:['pawn','crown'],
  rocket:['comet','planet'],peace:['bird','leaf'],pumpkin:['bat','ghost'],
  balloon:['balloon','plane']
}
const white=0xfff4de
function wings(kind,c){
  const p=new T.Group()
  switch(kind){
    case 'bat':
      plaque(p,0x4a286f,[[0,.16],[.38,.48],[.88,.52],[.65,.22],[.644,-.13],[.458,-.065],[.329,-.228],[.19,-.154],[0,-.223]])
      pipe(p,0xae7dee,[[0,.17,0],[.38,.48,0],[.88,.52,0]],.028)
      break
    case 'bird':
      for(let i=0;i<4;i++)ball(p,snow,.33,.21-i*.086,-i*.082,.399-i*.059,.094,.136).rotation.z=.62
      break
    case 'bee':
      ball(p,0xd6f4ff,.326,.176,0,.38,.165,.062,shiny).rotation.z=.49
      break
    case 'butterfly':
      for(const s of [-1,1]){
        const center=s===1?.39:.292
        ball(p,dark,center,s*.2,0,center,.248,.07).rotation.z=s*.49
        ball(p,c,center,s*.2,.035,center*.874,.21,.067).rotation.z=s*.49
        ball(p,0xffed91,center*1.28,s*.245,.086,.095,.084,.044)
      }
  }
  return batchParts(p)
}

function visitor(kind,c){
  const p=new T.Group()
  let flaps=false, tail=false
  switch(kind){
    case 'bee':
      flaps=true
      ball(p,gold,0,0,0,.438,.28,.263,shiny)
      for(const x of [-.235,.012])ball(p,dark,x,0,0,.103,x<0?.261:.289,.269)
      ball(p,0xffbf20,.295,.016,.074,.253)
      for(const s of [-1,1]){
        ball(p,dark,.399+s*.092,.058,.279-s*.034,.032,.047,.032)
        pipe(p,dark,[[.316,.173,s*.093],[.397,.361,s*.142]],.018)
        ball(p,dark,.397,.361,s*.142,.037)
      }
      break
    case 'bird':
      flaps=true
      ball(p,snow,0,0,0,.41,.184,.185)
      ball(p,snow,.329,.14,0,.177)
      ball(p,dark,.406,.184,.13,.031)
      plaque(p,gold,[[.465,.193],[.643,.12],[.464,.085]])
      for(const i of [-1,0,1])ball(p,snow,-.437,.05,i*.091,.196,.065,.071).rotation.z=-.21
      break
    case 'bat':
      flaps=true
      ball(p,0x201731,0,0,0,.255,.326,.215)
      for(const s of [-1,1]){
        ball(p,0x2b1c43,.161*s,.226,0,.079,.193,.087).rotation.z=-s*.31
        ball(p,0xff9b20,.096*s,.048,.204,.043,.06,.021,lit)
        plaque(p,snow,[[s*.102,-.07],[s*.079,-.159],[s*.042,-.07]]).position.z=.22
      }
      break
    case 'butterfly':
      flaps=true
      ball(p,dark,0,0,0,.075,.351,.079)
      for(const s of [-1,1])pipe(p,gold,[[0,.176,0],[.042*s,.36,0],[.149*s,.438,0]],.014)
      break
    case 'ghost':
      ball(p,snow,0,.062,0,.35,.423,.293)
      for(let i=-1;i<=1;i++)ball(p,snow,i*.224,-.183,0,.129,.215-.045*(i%2),.153)
      for(const s of [-1,1]){
        ball(p,dark,.118*s,.095,.278,.049,.073,.042)
        ball(p,snow,.366*s,-.018,0,.164,.074,.095).rotation.z=.6*s
      }
      ball(p,dark,0,-.055,.287,.055,.076,.032)
      break
    case 'fish':
      tail=true
      ball(p,c,0,0,0,.427,.295,.214,shiny)
      ball(p,snow,.049,0,0,.068,.301,.221)
      ball(p,dark,.263,.075,.165,.046)
      ball(p,snow,.278,.092,.201,.014)
      ball(p,gold,-.051,.253,0,.174,.117,.055).rotation.z=-.16
      ball(p,gold,-.124,-.058,.209,.131,.062,.036).rotation.z=.21
      break
    case 'bubble':
      ring(p,0x8addff,0,0,0,.307,.016)
      pipe(p,snow,[[-.192,.076,0],[-.129,.157,0],[-.036,.202,0]],.027)
      break
    case 'letter':
      box(p,white,0,0,0,.962,.621,.104,.04)
      pipe(p,0xc8864a,[[-.448,.284,.058],[0,-.032,.059],[.448,.284,.058]],.017)
      heart(p,0,-.032,.092,.131,0xe91645)
      break
    case 'heart':heart(p,0,0,0,.462,c);break
    case 'balloon':
      pipe(p,snow,[[0,-.166,0],[.044,-.47,0],[-.049,-.724,0]],.011)
      ball(p,c,0,.164,0,.317,.383,.316,shiny)
      ball(p,white,-.132,.304,.272,.036,.079,.018).rotation.z=-.36
      break
    case 'planet':
      ball(p,c,0,0,0,.359,.359,.359,shiny)
      ring(p,0xffcc57,0,0,0,.548,.042).rotation.set(1.27,.375,0)
      break
    case 'comet':
      for(let i=-1;i<=1;i++)pipe(p,i?0xff9a32:0xffeb91,[[-.689,i*.046,0],[.111,i*.109,0]],.028,lit)
      star(p,.213,0,.016,.339)
      break
    case 'lantern':
      ball(p,0xff5d25,0,0,0,.303,.365,.298,shiny)
      for(let i=-1;i<=1;i++)ring(p,gold,0,i*.212,0,i?.251:.305,.021).rotation.x=1.57
      ball(p,0xffda64,0,-.361,0,.112,.113,.117,lit)
      pipe(p,gold,[[0,-.417,0],[.045,-.621,0]],.026)
      break
    case 'pencil':
      box(p,gold,0,0,0,.853,.201,.191,.032)
      box(p,0xf43d63,-.461,0,0,.153,.203,.192)
      box(p,snow,-.349,0,0,.083,.209,.193)
      plaque(p,0xffddaa,[[.439,.094],[.604,0],[.439,-.094]])
      ball(p,dark,.598,0,0,.033)
      break
    case 'plane':
      for(const s of [-1,1]){
        const wing=plaque(p,s<0?snow:0xffcd62,[[-.563,0],[-.72,.358],[.67,0]],.019)
        wing.rotation.x=s*1.18
      }
      plaque(p,white,[[-.556,0],[-.326,-.22],[.67,0]])
      break
    case 'pawn':
      ball(p,c,0,.244,0,.194,.194,.194,shiny)
      ball(p,c,0,-.077,0,.134,.257,.134,shiny)
      ball(p,c,0,-.317,0,.33,.092,.262,shiny)
      ring(p,gold,0,.044,0,.141,.032).rotation.x=1.57
      break
    case 'crown':
      plaque(p,gold,[[-.352,-.236],[-.471,.24],[-.192,.045],[0,.391],[.192,.045],[.471,.24],[.352,-.236]],.104)
      ball(p,0xde1338,0,-.038,.063,.082)
      break
    case 'leaf':
      for(let i=-1;i<=1;i++)ball(p,0x78ce51,i*.21,.104,.01,.24,.087,.078).rotation.z=.65
      pipe(p,0xe0ff93,[[-.436,-.041,0],[.391,-.014,0]],.018)
      break
    default:star(p,0,0,0,.461)
  }
  const model=batchParts(p)
  if(flaps){
    const right=wings(kind,c),left=right.clone()
    left.scale.x=-1
    model.add(left,right)
    const side=kind==='bee'||kind==='bird'
    if(side){left.position.y=right.position.y=.121; left.position.x=right.position.x=-.082}
    model.userData.pose=t=>{
      const beat=Math.sin(t*(kind==='bee'?24:kind==='bird'?6:10))
      if(side){
        left.rotation.set(.15,1.72,-.42-.68*beat,'YZX')
        right.rotation.set(.15,1.72,.42+.68*beat,'YZX')
      }else{
        right.rotation.y=.43+.64*beat
        left.rotation.y=-right.rotation.y
      }
    }
  }
  if(tail){
    const fin=new T.Group()
    plaque(fin,c,[[0,0],[-.22,.196],[-.22,-.196]],.054)
    const section=batchParts(fin)
    section.position.x=-.343
    model.add(section)
    model.userData.pose=t=>section.rotation.y=.71*Math.sin(t*9)
  }
  return model
}

// Make two small moving groups, leaving the central countdown and its controls clear.
export function seasonalCast(parent,type){
  const pair=kinds[type]
  const actors=Array.from({length:6},(_,i)=>{
    const kind=pair[pairing[i]]
    const color=kind==='pawn'?(i===0?snow:0x513286):kind==='heart'?[0xff2552,0xff89ac][i%3===0?1:0]:colors[i%4]
    const m=visitor(kind,color)
    parent.add(m)
    return {m,kind}
  })
  return (t,w,h,portrait)=>{
    actors.forEach(({m,kind},i)=>{
      const {a,x,y,direction,s}=visitorPath(i,t,w,h,portrait)
      const turns=['bird','fish','bee','plane','comet'].includes(kind)
      m.position.set(x,-y,s)
      m.scale.set(turns&&direction<0?-s:s,s,s)
      const turn=-(direction<0?-1:1)*Math.atan2(.135,Math.abs(direction))
      m.rotation.set(.139*Math.sin(a),turns?turn:.39*Math.cos(a),.21*Math.sin(a*2))
      m.userData.pose?.(t+i)
    })
  }
}

export function outdoorLight(scene){
  const sun=new T.DirectionalLight(0xffeac4,2.33)
  sun.position.set(-3,5,3.45)
  const rim=new T.DirectionalLight(0xcddfff,3.3)
  rim.position.set(1,3,-3.7)
  scene.add(sun,rim,new T.HemisphereLight(0xfff9f1,0xc8c6ff,1.64))
}

export function visitors(host,texture){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  host.append(renderer.domElement)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,0,-1,.1,4000)
  camera.position.z=1600
  const cast=new T.Group()
  scene.add(cast)
  outdoorLight(scene)
  let w,h,portrait,animate,seconds=0,dirty=true
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    portrait=matchMedia('(max-aspect-ratio: 4/5)').matches
    camera.right=w
    camera.bottom=-h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(Math.max(1,devicePixelRatio),2,Math.sqrt(2100000/(w*h))))
    renderer.setSize(w,h,false)
    dirty=true
  }
  new ResizeObserver(resize).observe(host)
  resize()
  return {
    change(type){
      const materials=new Set(),geometries=new Set()
      cast.traverse(o=>{
        if(o.isMesh)geometries.add(o.geometry)
        if(o.isSprite)materials.add(o.material)
      })
      for(const geometry of geometries)geometry.dispose()
      for(const material of materials)material.dispose()
      cast.clear()
      seconds=0
      animate=type==='christmas'?winterCast(cast,texture):seasonalCast(cast,type)
      host.dataset.scene=type
      dirty=true
    },
    draw(dt,reduced){
      if(!animate||(!dirty&&reduced))return
      if(!reduced)seconds+=dt
      animate(seconds,w,h,portrait)
      renderer.render(scene,camera)
      dirty=false
    }
  }
}
